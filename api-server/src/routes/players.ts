import { clerkClient, getAuth } from "@clerk/express";
import {
  AssignPlayerTierBody,
  AssignPlayerTierParams,
  CreatePlayerBody,
  DeletePlayerParams,
  GetCurrentAccountResponse,
  GetPlayersResponse,
  GetPlayersResponseItem,
  ListStaffResponse,
  RemovePlayerTierParams,
  RemovePlayerTierResponse,
  RemoveStaffMemberParams,
  UpsertStaffMemberBody,
  UpsertStaffMemberResponse,
  UpdatePlayerBody,
  UpdatePlayerParams,
  UpdatePlayerResponse,
} from "@workspace/api-zod";
import { appUsersTable, db, tierPlayersTable } from "@workspace/db";
import { and, eq, ne, sql } from "drizzle-orm";
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";

const router: IRouter = Router();

const DEFAULT_ROSTER = [
  { name: "NotRealM00N", power: 100, region: "Europa", skinName: null },
  { name: "V1yrx", skinName: "spotful", power: 50, region: "Europa" },
  { name: "itsOrian_", skinName: "kamifps", power: 55, region: "Europa" },
  { name: "Itz_FELIX230", skinName: "bbbilalll", power: 40, region: "Europa" },
  { name: "itz2jo", skinName: "2jo", power: 45, region: "Europa" },
  { name: "ZodexExE", power: 70, region: "Europa", skinName: null },
  { name: "LightCoree", skinName: "Rged13", power: 45, region: "Europa" },
  { name: "_xMoonLight", power: 35, region: "Europa", skinName: null },
  { name: "ItzRealWo1v", power: 60, region: "Europa", skinName: null },
];

const ROLE_UPDATE_LOCK = 68120471;
const OWNER_IDENTIFIERS = new Set(["sevnnxv", "sevn"]);
const TESTER_ALLOWED_TIERS = new Set([
  "LT5",
  "HT5",
  "LT4",
  "HT4",
  "PHT4",
  "LT3",
  "PLT3",
]);
type AppRole = "admin" | "helper" | "tester" | "user";

function currentUserId(req: Request): string | null {
  return getAuth(req).userId ?? null;
}

function isOwnerIdentity(user: Awaited<ReturnType<typeof clerkClient.users.getUser>>): boolean {
  const identifiers = [
    user.username,
    ...user.emailAddresses.map((email) => email.emailAddress.split("@")[0]),
  ];
  return identifiers.some(
    (identifier) =>
      identifier != null && OWNER_IDENTIFIERS.has(identifier.trim().toLowerCase()),
  );
}

async function findClerkUserByIdentifier(identifier: string) {
  const exactIdentifier = identifier.trim();
  const isEmail = exactIdentifier.includes("@");
  const matchingUsers = await clerkClient.users.getUserList({
    ...(isEmail
      ? { emailAddress: [exactIdentifier] }
      : { username: [exactIdentifier] }),
    limit: 20,
  });
  return matchingUsers.data.find((user) =>
    isEmail
      ? user.emailAddresses.some(
          (email) => email.emailAddress.toLowerCase() === exactIdentifier.toLowerCase(),
        )
      : user.username?.toLowerCase() === exactIdentifier.toLowerCase(),
  );
}

async function provisionAccount(userId: string) {
  const clerkUser = await clerkClient.users.getUser(userId);
  const isOwner = isOwnerIdentity(clerkUser);

  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${ROLE_UPDATE_LOCK})`);

    if (isOwner) {
      await tx
        .update(appUsersTable)
        .set({ role: "user" })
        .where(
          and(
            eq(appUsersTable.role, "admin"),
            ne(appUsersTable.clerkUserId, userId),
          ),
        );
    }

    await tx
      .insert(appUsersTable)
      .values({ clerkUserId: userId, role: isOwner ? "admin" : "user" })
      .onConflictDoNothing();

    const [existing] = await tx
      .select()
      .from(appUsersTable)
      .where(eq(appUsersTable.clerkUserId, userId))
      .limit(1);
    if (!existing) {
      throw new Error("Could not provision the signed-in account.");
    }

    const role: AppRole = isOwner
      ? "admin"
      : existing.role === "admin"
        ? "user"
        : existing.role;
    if (existing.role === role) return existing;

    const [updated] = await tx
      .update(appUsersTable)
      .set({ role })
      .where(eq(appUsersTable.clerkUserId, userId))
      .returning();
    return updated;
  });
}

async function requireRoles(
  req: Request,
  res: Response,
  next: NextFunction,
  allowedRoles: AppRole[],
): Promise<void> {
  const userId = currentUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Sign in is required." });
    return;
  }

  const account = await provisionAccount(userId);
  if (!allowedRoles.includes(account.role)) {
    res.status(403).json({ error: "Your account does not have permission for this action." });
    return;
  }

  res.locals.accountRole = account.role;
  next();
}

const requireAdmin = (req: Request, res: Response, next: NextFunction) =>
  requireRoles(req, res, next, ["admin"]);
const requireRosterManager = (req: Request, res: Response, next: NextFunction) =>
  requireRoles(req, res, next, ["admin", "helper"]);
const requireTierManager = (req: Request, res: Response, next: NextFunction) =>
  requireRoles(req, res, next, ["admin", "helper", "tester"]);

function toPlayer(row: typeof tierPlayersTable.$inferSelect) {
  return {
    name: row.name,
    skinName: row.skinName,
    power: row.power,
    region: row.region,
    tiers: row.tiers,
  };
}

async function findPlayer(name: string) {
  const [player] = await db
    .select()
    .from(tierPlayersTable)
    .where(eq(tierPlayersTable.name, name))
    .limit(1);
  return player;
}

router.get("/me", async (req, res): Promise<void> => {
  const userId = currentUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Sign in is required." });
    return;
  }

  const account = await provisionAccount(userId);
  res.json(GetCurrentAccountResponse.parse({ role: account.role }));
});

router.get("/staff", requireAdmin, async (_req, res): Promise<void> => {
  const records = await db
    .select({
      clerkUserId: appUsersTable.clerkUserId,
      role: appUsersTable.role,
    })
    .from(appUsersTable)
    .where(sql`${appUsersTable.role} in ('helper', 'tester')`);

  const staff = await Promise.all(
    records.map(async (record) => {
      const clerkUser = await clerkClient.users.getUser(record.clerkUserId);
      const identifier =
        clerkUser.username ?? clerkUser.primaryEmailAddress?.emailAddress;
      if (!identifier) {
        throw new Error("A staff account is missing a username and email address.");
      }
      return { identifier, role: record.role };
    }),
  );
  res.json(ListStaffResponse.parse(staff));
});

router.put("/staff", requireAdmin, async (req, res): Promise<void> => {
  const parsed = UpsertStaffMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid account username and staff role." });
    return;
  }

  const identifier = parsed.data.identifier.trim();
  if (OWNER_IDENTIFIERS.has(identifier.toLowerCase())) {
    res.status(400).json({ error: "The owner account cannot be changed from staff management." });
    return;
  }

  const target = await findClerkUserByIdentifier(identifier);
  if (!target) {
    res.status(404).json({ error: "No signed-up account has that exact username or email." });
    return;
  }
  if (isOwnerIdentity(target)) {
    res.status(400).json({ error: "The owner account cannot be changed from staff management." });
    return;
  }

  await db
    .insert(appUsersTable)
    .values({ clerkUserId: target.id, role: parsed.data.role })
    .onConflictDoUpdate({
      target: appUsersTable.clerkUserId,
      set: { role: parsed.data.role },
    });

  res.json(
    UpsertStaffMemberResponse.parse({
      identifier: target.username ?? target.primaryEmailAddress?.emailAddress ?? identifier,
      role: parsed.data.role,
    }),
  );
});

router.delete("/staff/:identifier", requireAdmin, async (req, res): Promise<void> => {
  const params = RemoveStaffMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Enter a valid staff username or email." });
    return;
  }

  const target = await findClerkUserByIdentifier(params.data.identifier);
  if (!target) {
    res.status(404).json({ error: "Staff member was not found." });
    return;
  }

  const [removed] = await db
    .update(appUsersTable)
    .set({ role: "user" })
    .where(
      and(
        eq(appUsersTable.clerkUserId, target.id),
        sql`${appUsersTable.role} in ('helper', 'tester')`,
      ),
    )
    .returning({ clerkUserId: appUsersTable.clerkUserId });
  if (!removed) {
    res.status(404).json({ error: "Staff member was not found." });
    return;
  }

  res.sendStatus(204);
});

router.get("/players", async (_req, res): Promise<void> => {
  await db.insert(tierPlayersTable).values(DEFAULT_ROSTER).onConflictDoNothing();
  const players = await db.select().from(tierPlayersTable);
  res.json(GetPlayersResponse.parse(players.map(toPlayer)));
});

router.post("/players", requireRosterManager, async (req, res): Promise<void> => {
  const parsed = CreatePlayerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Check the player name, region, and power." });
    return;
  }

  const duplicate = await db
    .select({ id: tierPlayersTable.id })
    .from(tierPlayersTable)
    .where(sql`lower(${tierPlayersTable.name}) = lower(${parsed.data.name})`)
    .limit(1);
  if (duplicate.length) {
    res.status(409).json({ error: "A player with that name already exists." });
    return;
  }

  const [player] = await db
    .insert(tierPlayersTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(GetPlayersResponseItem.parse(toPlayer(player)));
});

router.patch("/players/:name", requireRosterManager, async (req, res): Promise<void> => {
  const params = UpdatePlayerParams.safeParse(req.params);
  const parsed = UpdatePlayerBody.safeParse(req.body);
  if (!params.success || !parsed.success) {
    res.status(400).json({ error: "Check the player details and try again." });
    return;
  }

  const current = await findPlayer(params.data.name);
  if (!current) {
    res.status(404).json({ error: "Player was not found." });
    return;
  }

  const duplicate = await db
    .select({ id: tierPlayersTable.id })
    .from(tierPlayersTable)
    .where(
      and(
        sql`lower(${tierPlayersTable.name}) = lower(${parsed.data.name})`,
        sql`${tierPlayersTable.id} <> ${current.id}`,
      ),
    )
    .limit(1);
  if (duplicate.length) {
    res.status(409).json({ error: "A player with that name already exists." });
    return;
  }

  const [player] = await db
    .update(tierPlayersTable)
    .set(parsed.data)
    .where(eq(tierPlayersTable.id, current.id))
    .returning();
  res.json(UpdatePlayerResponse.parse(toPlayer(player)));
});

router.delete("/players/:name", requireRosterManager, async (req, res): Promise<void> => {
  const params = DeletePlayerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid player name." });
    return;
  }

  const [player] = await db
    .delete(tierPlayersTable)
    .where(eq(tierPlayersTable.name, params.data.name))
    .returning({ id: tierPlayersTable.id });
  if (!player) {
    res.status(404).json({ error: "Player was not found." });
    return;
  }

  res.sendStatus(204);
});

router.put("/players/:name/tiers", requireTierManager, async (req, res): Promise<void> => {
  const params = AssignPlayerTierParams.safeParse(req.params);
  const parsed = AssignPlayerTierBody.safeParse(req.body);
  if (!params.success || !parsed.success) {
    res.status(400).json({ error: "Choose a valid kit and tier." });
    return;
  }

  if (
    res.locals.accountRole === "tester" &&
    !TESTER_ALLOWED_TIERS.has(parsed.data.tier)
  ) {
    res.status(403).json({ error: "Tester accounts can only assign LT3 or lower." });
    return;
  }

  const current = await findPlayer(params.data.name);
  if (!current) {
    res.status(404).json({ error: "Player was not found." });
    return;
  }

  const [player] = await db
    .update(tierPlayersTable)
    .set({ tiers: { ...current.tiers, [parsed.data.kit]: parsed.data.tier } })
    .where(eq(tierPlayersTable.id, current.id))
    .returning();
  res.json(UpdatePlayerResponse.parse(toPlayer(player)));
});

router.delete(
  "/players/:name/tiers/:kit",
  requireTierManager,
  async (req, res): Promise<void> => {
    const params = RemovePlayerTierParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Choose a valid player and kit." });
      return;
    }

    const current = await findPlayer(params.data.name);
    if (!current) {
      res.status(404).json({ error: "Player was not found." });
      return;
    }

    const tiers = { ...current.tiers };
    delete tiers[params.data.kit];
    const [player] = await db
      .update(tierPlayersTable)
      .set({ tiers })
      .where(eq(tierPlayersTable.id, current.id))
      .returning();
    res.json(RemovePlayerTierResponse.parse(toPlayer(player)));
  },
);

export default router;
