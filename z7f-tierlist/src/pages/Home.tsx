import { useEffect, useMemo, useState } from "react";
import { useAuth, useClerk, useUser } from "@clerk/react";
import {
  getGetCurrentAccountQueryKey,
  getGetPlayersQueryKey,
  useGetCurrentAccount,
  useGetPlayers,
} from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  ALL_TIERS,
  TIER_LABELS,
  getPlayerPoints,
  getSkinUrl,
  players,
  tierIcons,
  TIER_POINTS,
  type Kit,
  type Player,
} from "@/data/players";
import { playClickSound } from "@/lib/sounds";

type Selection = "overall" | Kit;

const initials = (name: string) =>
  name
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || name.slice(0, 2).toUpperCase();

function Bust({
  player,
  size = "row",
}: {
  player: Player;
  size?: "row" | "large";
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [player.name]);

  return (
    <span className={`sora-bust sora-bust-${size}`} aria-hidden="true">
      {!failed ? (
        <img
          src={getSkinUrl(player)}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="sora-bust-fallback">{initials(player.name)}</span>
      )}
    </span>
  );
}

function CrownMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M5 11.5 11 16l5-9 5 9 6-4.5-2.2 13H7.2L5 11.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M8 28h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function WolfMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="m5 5 8 3 3-2 3 2 8-3-2 10-2 8-7 5-7-5-2-8L5 5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m9 12 5-1 2 3 2-3 5 1-3 5-4 2-4-2-3-5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M14 14h.01M18 14h.01M15 18h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SearchMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function InfoMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7.2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 9v4.1M10 6.6h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CloseMark() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="m4 4 10 10M14 4 4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function TierMark({ tier }: { tier?: string | null }) {
  if (!tier) {
    return (
      <span className="sora-tier sora-tier-empty" aria-label="Unranked">
        <span aria-hidden="true">—</span>
      </span>
    );
  }

  return (
    <span className="sora-tier sora-tier-assigned" title={tier}>
      {tier}
    </span>
  );
}

function getRegionShortName(region: string): string {
  const normalized = region.trim().toLocaleLowerCase();
  if (normalized === "europa" || normalized === "europe") return "EU";
  if (normalized === "asia") return "AS";
  if (normalized === "north america") return "NA";
  if (normalized === "south america") return "SA";
  if (normalized === "unregistered") return "—";
  return region.slice(0, 2).toLocaleUpperCase();
}

function hasTierRecord(player: Player): boolean {
  return ALL_TIERS.some((kit) => Boolean(player.tiers[kit]));
}

function getPlayerPosition(player: Player, kit: Selection, roster: Player[]): number | null {
  const rankedPlayers = roster
    .filter((candidate) =>
      kit === "overall" ? hasTierRecord(candidate) : Boolean(candidate.tiers[kit]),
    )
    .sort((a, b) => {
      if (kit === "overall") return getPlayerPoints(b) - getPlayerPoints(a);
      return (
        (TIER_POINTS[b.tiers[kit] ?? ""] ?? 0) -
        (TIER_POINTS[a.tiers[kit] ?? ""] ?? 0)
      );
    });
  const index = rankedPlayers.findIndex((candidate) => candidate.name === player.name);
  return index === -1 ? null : index + 1;
}

function PlayerDialog({
  player,
  onClose,
  position,
}: {
  player: Player | null;
  onClose: () => void;
  position: number | null;
}) {
  useEffect(() => {
    if (!player) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [player, onClose]);

  if (!player) return null;
  const score = getPlayerPoints(player);
  const hasRecordedTiers = hasTierRecord(player);

  return (
    <div
      className="sora-dialog-scrim"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="sora-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sora-player-title"
      >
        <button className="sora-dialog-close" type="button" onClick={onClose} aria-label="Close player details">
          <CloseMark />
        </button>
        <div className="sora-dialog-topline">PLAYER RECORD</div>
        <div className="sora-dialog-identity">
          <Bust player={player} size="large" />
          <div className="sora-dialog-name-block">
            <span className="sora-region sora-region-dialog">{player.region}</span>
            <h2 id="sora-player-title">{player.name}</h2>
            <p>{player.region === "Unregistered" ? "Unregistered player preview" : "Current Wolf roster"}</p>
          </div>
        </div>
        <div className="sora-dialog-stats">
          <div>
            <span>Leaderboard position</span>
            <strong>{position ? `#${position}` : "Unranked"}</strong>
          </div>
          <div>
            <span>Recorded score</span>
            <strong>{score} <small>pts</small></strong>
          </div>
        </div>
        <div className="sora-dialog-section-title">KIT RECORD</div>
        <div className="sora-dialog-kits">
          {ALL_TIERS.map((kit) => (
            <div className="sora-dialog-kit" key={kit}>
              <img src={tierIcons[kit]} alt="" />
              <span>{TIER_LABELS[kit]}</span>
              <TierMark tier={player.tiers[kit]} />
            </div>
          ))}
        </div>
        <p className="sora-dialog-note">
          {hasRecordedTiers
            ? "Only published kit results contribute to this player's overall score."
            : "No kit tiers are recorded for this player yet. Position and score remain unranked until results are published."}
        </p>
        <button className="sora-dialog-done" type="button" onClick={onClose}>Return to rankings</button>
      </section>
    </div>
  );
}

export default function Home() {
  const [activeKit, setActiveKit] = useState<Selection>("overall");
  const [query, setQuery] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [showInformation, setShowInformation] = useState(false);
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const { user } = useUser();
  const accountQuery = useGetCurrentAccount({
    query: {
      enabled: isSignedIn === true,
      retry: false,
      queryKey: getGetCurrentAccountQueryKey(),
    },
  });
  const playersQuery = useGetPlayers({
    query: { refetchInterval: 15_000, queryKey: getGetPlayersQueryKey() },
  });
  const roster: Player[] = playersQuery.data ?? players;

  const filteredPlayers = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    const currentRecords = roster.filter((player) =>
      !needle ||
      `${player.name} ${player.skinName ?? ""} ${player.region}`
        .toLocaleLowerCase()
        .includes(needle),
    );
    const kitRecords =
      activeKit === "overall"
        ? currentRecords
        : currentRecords.filter((player) => Boolean(player.tiers[activeKit]));

    return kitRecords.sort((a, b) => {
      if (activeKit === "overall") return getPlayerPoints(b) - getPlayerPoints(a);
      return (
        (TIER_POINTS[b.tiers[activeKit] ?? ""] ?? 0) -
        (TIER_POINTS[a.tiers[activeKit] ?? ""] ?? 0)
      );
    });
  }, [activeKit, query, roster]);

  const queryText = query.trim();
  const hasExactPlayer = roster.some(
    (player) => player.name.toLocaleLowerCase() === queryText.toLocaleLowerCase(),
  );
  const guestPlayer: Player | null =
    activeKit === "overall" && queryText.length > 1 && !hasExactPlayer
      ? { name: queryText, power: 0, region: "Unregistered", tiers: {} }
      : null;
  const visiblePlayers = guestPlayer
    ? [...filteredPlayers, guestPlayer]
    : filteredPlayers;
  const recordedTierCount = roster.reduce(
    (count, player) =>
      count + ALL_TIERS.filter((kit) => Boolean(player.tiers[kit])).length,
    0,
  );
  const selectedPlayerPosition = selectedPlayer
    ? getPlayerPosition(selectedPlayer, activeKit, roster)
    : null;
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <main className="sora-bust-root" id="top">
      <style>{`
        .sora-bust-root {
          --sora-bg: #0b111b;
          --sora-panel: #111a27;
          --sora-panel-soft: #151f2e;
          --sora-line: #263244;
          --sora-line-soft: rgba(144, 166, 197, .12);
          --sora-ink: #e8edf6;
          --sora-muted: #8c9bb0;
          --sora-dim: #5d6b7e;
          --sora-violet: #c177f3;
          --sora-aqua: #75d8d0;
          min-height: 100dvh;
          background:
            radial-gradient(ellipse at 49% -20%, rgba(91, 116, 160, .12), transparent 48%),
            var(--sora-bg);
          color: var(--sora-ink);
          padding: 30px 26px 64px;
          font-family: "Rajdhani", sans-serif;
          position: relative;
          overflow: hidden;
        }
        .sora-bust-root, .sora-bust-root * { box-sizing: border-box; }
        .sora-bust-root::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          opacity: .15;
          background-image: radial-gradient(rgba(175, 194, 222, .25) .55px, transparent .55px);
          background-size: 7px 7px;
          mask-image: linear-gradient(to bottom, black, transparent 68%);
        }
        .sora-shell { max-width: 1184px; margin: 0 auto; position: relative; z-index: 1; }
        .sora-topbar {
          min-height: 76px;
          padding: 12px 18px;
          display: flex;
          align-items: center;
          gap: 26px;
          background: rgba(17, 26, 39, .88);
          border: 1px solid var(--sora-line);
          border-radius: 13px;
          box-shadow: 0 12px 38px rgba(1, 6, 14, .18);
        }
        .sora-brand { display: flex; align-items: center; gap: 12px; min-width: 185px; }
        .sora-brand-mark {
          width: 40px; height: 40px; display: grid; place-items: center;
          color: var(--sora-violet); background: rgba(193, 119, 243, .08);
          border: 1px solid rgba(193, 119, 243, .22); border-radius: 11px;
        }
        .sora-brand-mark svg { width: 27px; height: 27px; }
        .sora-brand-name { font-family: "Orbitron", sans-serif; font-weight: 800; font-size: 15px; letter-spacing: .095em; }
        .sora-brand-sub { font-size: 10px; text-transform: uppercase; letter-spacing: .2em; color: var(--sora-muted); margin-top: 3px; }
        .sora-top-nav { display: flex; gap: 28px; align-items: center; margin: 0 auto; color: #8290a4; font-size: 14px; font-weight: 700; }
         .sora-top-nav a { padding: 8px 1px; color: inherit; text-decoration: none; transition: color .16s ease; }
         .sora-top-nav a:hover { color: var(--sora-ink); }
         .sora-top-nav .is-current { color: var(--sora-ink); position: relative; }
        .sora-top-nav .is-current::after { content: ""; position: absolute; height: 2px; background: var(--sora-violet); bottom: 1px; left: 0; right: 0; }
        .sora-account-link { color: #d8b3f0 !important; }
        .sora-account-link:hover { color: #f4e5ff !important; }
        .sora-account-name { max-width: 125px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #92a2b7; font-size: 12px; }
        .sora-signout {
          padding: 6px 9px; color: #c7d1df; background: #172334; border: 1px solid #304056;
          border-radius: 7px; cursor: pointer; font: 700 11px "Rajdhani", sans-serif;
        }
        .sora-signout:hover { background: #23334a; }
        .sora-register-bar {
          display:flex; align-items:center; justify-content:space-between; gap:18px; margin-top:23px; padding:16px 18px;
          background:linear-gradient(115deg, rgba(193,119,243,.11), rgba(17,26,39,.92) 46%);
          border:1px solid rgba(193,119,243,.24); border-radius:12px;
        }
        .sora-register-copy strong { display:block; color:#e9dcf5; font:700 12px "Orbitron",sans-serif; }
        .sora-register-copy span { display:block; margin-top:5px; color:#96a5ba; font-size:12px; }
        .sora-register-actions { display:flex; align-items:center; gap:8px; flex:0 0 auto; }
        .sora-register-actions a {
          display:inline-flex; align-items:center; justify-content:center; min-height:36px; padding:0 12px;
          color:#dce5f0; background:#172334; border:1px solid #344258; border-radius:8px;
          text-decoration:none; font-size:12px; font-weight:700;
        }
        .sora-register-actions a:first-child { color:white; background:#8344ad; border-color:#a366cb; }
        .sora-register-actions a:first-child:hover { background:#9c59cd; }
        .sora-roster-status { margin:9px 3px 0; color:#728197; font-size:11px; }
        .sora-search { position: relative; width: min(220px, 25vw); flex: 0 0 auto; }
        .sora-search svg { position: absolute; width: 17px; height: 17px; top: 50%; left: 12px; transform: translateY(-50%); color: #718198; }
        .sora-search input {
          width: 100%; height: 38px; padding: 0 12px 0 37px; color: var(--sora-ink);
          border: 1px solid #2a3749; border-radius: 9px; background: #0c1420;
          font: 600 13px "Rajdhani", sans-serif; outline: none; transition: border-color .16s ease, background .16s ease;
        }
        .sora-search input::placeholder { color: #657287; }
        .sora-search input:focus { border-color: rgba(193,119,243,.66); background: #101a28; }
        .sora-content { margin-top: 34px; }
        .sora-heading-line { display: flex; align-items: end; justify-content: space-between; gap: 18px; margin: 0 3px 19px; }
        .sora-eyebrow { display: flex; align-items: center; gap: 8px; color: var(--sora-aqua); text-transform: uppercase; letter-spacing: .19em; font-size: 11px; font-weight: 700; }
        .sora-live-dot { width: 6px; height: 6px; background: var(--sora-aqua); border-radius: 50%; box-shadow: 0 0 12px rgba(117,216,208,.58); }
        .sora-heading-line h1 { margin: 7px 0 0; color: #f0f3f9; font: 700 clamp(24px, 3.3vw, 33px)/1.1 "Orbitron", sans-serif; letter-spacing: -.045em; }
        .sora-heading-line p { margin: 8px 0 0; color: #8b9aaf; font-size: 14px; letter-spacing: .02em; }
        .sora-roster-count { padding: 7px 11px; border: 1px solid var(--sora-line); border-radius: 8px; color: #a1afc3; font: 600 11px "Orbitron", sans-serif; letter-spacing: .08em; white-space: nowrap; }
        .sora-filter-panel {
          padding: 13px 15px 14px; background: rgba(17, 26, 39, .86);
          border: 1px solid var(--sora-line); border-radius: 12px;
          display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
        }
        .sora-filter-label { color: #728197; font: 600 9px "Orbitron", sans-serif; text-transform: uppercase; letter-spacing: .15em; margin: 0 4px 0 1px; }
        .sora-filter-button {
          height: 42px; min-width: 44px; padding: 5px 10px; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
          color: #9ba9bc; border: 1px solid #263345; border-radius: 8px; background: #101927;
          cursor: pointer; transition: background .16s ease, border-color .16s ease, color .16s ease, transform .16s ease;
          font: 700 11px "Rajdhani", sans-serif; letter-spacing: .055em;
        }
        .sora-filter-button:hover { color: #eff3fa; border-color: #58677d; background: #182335; transform: translateY(-1px); }
        .sora-filter-button:focus-visible, .sora-info-button:focus-visible, .sora-player-row:focus-visible, .sora-dialog button:focus-visible {
          outline: 2px solid #d49bfa; outline-offset: 2px;
        }
        .sora-filter-button[aria-pressed="true"] { color: #f3e8fc; border-color: rgba(193,119,243,.62); background: rgba(193,119,243,.14); box-shadow: inset 0 0 0 1px rgba(193,119,243,.08); }
        .sora-filter-button img { width: 22px; height: 22px; object-fit: contain; image-rendering: pixelated; }
        .sora-filter-overall { min-width: 102px; color: #d5c6a4; }
        .sora-filter-overall svg { width: 20px; height: 20px; }
        .sora-filter-spacer { flex: 1; min-width: 10px; }
        .sora-info-button {
          display: inline-flex; align-items: center; gap: 7px; height: 37px; padding: 0 13px;
          color: #cbd5e3; background: #1b2738; border: 1px solid #344257; border-radius: 8px;
          font: 700 12px "Rajdhani", sans-serif; cursor: pointer; transition: background .16s ease, border-color .16s ease;
        }
        .sora-info-button:hover { background: #243248; border-color: #53647b; }
        .sora-info-button svg { width: 16px; height: 16px; color: #b8c8df; }
        .sora-table-wrap { margin-top: 15px; overflow: hidden; background: rgba(17,26,39,.83); border: 1px solid var(--sora-line); border-radius: 12px; }
        .sora-table-head, .sora-player-row {
          display: grid;
          grid-template-columns: 58px minmax(180px, 1.4fr) minmax(100px, .66fr) repeat(7, minmax(57px, .62fr));
          align-items: center;
        }
        .sora-table-head { min-height: 42px; padding: 0 13px; background: rgba(9,15,24,.35); border-bottom: 1px solid var(--sora-line-soft); }
        .sora-column-title { color: #66758a; text-transform: uppercase; letter-spacing: .13em; font: 600 9px "Orbitron", sans-serif; }
        .sora-kit-head { display: grid; place-items: center; height: 100%; transition: background .16s ease; }
        .sora-kit-head img { width: 18px; height: 18px; object-fit: contain; opacity: .65; image-rendering: pixelated; }
        .sora-kit-head.is-active { background: rgba(193,119,243,.07); }
        .sora-kit-head.is-active img { opacity: 1; filter: drop-shadow(0 0 5px rgba(193,119,243,.4)); }
        .sora-player-row {
          width: 100%; min-height: 68px; padding: 7px 13px; text-align: left; color: inherit;
          background: transparent; border: 0; border-bottom: 1px solid rgba(137,159,190,.1);
          cursor: pointer; font: inherit; transition: background .16s ease;
        }
        .sora-player-row:last-child { border-bottom: 0; }
        .sora-player-row:hover { background: rgba(145,166,197,.065); }
        .sora-player-row:focus-visible { position: relative; z-index: 1; }
        .sora-rank { font: 700 13px "Orbitron", sans-serif; color: #66758a; }
        .sora-player-cell { display: flex; align-items: center; gap: 11px; min-width: 0; }
        .sora-bust {
          overflow: hidden; position: relative; flex: 0 0 auto; display: inline-flex; align-items: flex-end; justify-content: center;
          background: linear-gradient(145deg, #26354a 0%, #111c2b 77%); border: 1px solid #3a4b62;
        }
        .sora-bust-row { width: 44px; height: 48px; border-radius: 8px 8px 5px 5px; }
        .sora-bust-large { width: 112px; height: 118px; border-radius: 15px 15px 9px 9px; border-color: rgba(193,119,243,.4); }
        .sora-bust img { width: 100%; height: 100%; object-fit: contain; object-position: center bottom; }
        .sora-bust-fallback { width: 100%; height: 100%; display: grid; place-items: center; color: #dbc4ee; background: linear-gradient(145deg, #27334b, #182238); font: 700 13px "Orbitron", sans-serif; letter-spacing: .04em; }
        .sora-bust-large .sora-bust-fallback { font-size: 27px; }
        .sora-player-name { display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #e2e9f3; font-size: 16px; font-weight: 700; letter-spacing: .02em; }
        .sora-player-meta { margin-top: 2px; color: #718198; font-size: 11px; font-weight: 600; }
        .sora-region { display: inline-flex; align-items: center; justify-content: center; min-width: 46px; height: 28px; padding: 0 9px; border-radius: 7px; color: #a4c9e8; background: rgba(74,137,182,.14); border: 1px solid rgba(102,161,203,.21); font: 700 11px "Orbitron", sans-serif; }
        .sora-tier-cell { display: grid; place-items: center; height: 100%; transition: background .16s ease; }
        .sora-tier-cell.is-active { background: rgba(193,119,243,.055); }
        .sora-tier { display: inline-grid; place-items: center; min-width: 39px; height: 25px; padding: 0 6px; border-radius: 7px; font: 700 10px "Orbitron", sans-serif; letter-spacing: .015em; }
        .sora-tier-empty { color: #5d6a7c; background: rgba(127,146,173,.055); border: 1px solid rgba(127,146,173,.13); font-size: 13px; }
        .sora-tier-assigned { color: #e7d0f7; background: rgba(193,119,243,.13); border: 1px solid rgba(193,119,243,.27); }
        .sora-empty-state { min-height: 200px; display: grid; place-items: center; padding: 30px; text-align: center; color: #8796aa; }
        .sora-empty-icon { width: 38px; height: 38px; display: grid; place-items: center; margin: 0 auto 12px; border: 1px solid #344256; border-radius: 12px; color: #93a3b9; background: #172233; }
        .sora-empty-state strong { display: block; color: #d5deea; font: 600 14px "Orbitron", sans-serif; }
        .sora-empty-state span { display: block; margin-top: 6px; font-size: 13px; }
        .sora-footnote { display: flex; justify-content: space-between; gap: 18px; margin: 12px 3px 0; color: #657388; font-size: 11px; letter-spacing: .02em; }
        .sora-footnote strong { color: #91a0b4; font-weight: 700; }
        .sora-dialog-scrim { position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; padding: 20px; background: rgba(3,7,13,.78); backdrop-filter: blur(8px); animation: soraFadeIn .16s ease both; }
        .sora-dialog { width: min(100%, 490px); max-height: min(90dvh, 760px); overflow: auto; position: relative; padding: 25px; background: #111b29; border: 1px solid #35455c; border-radius: 16px; box-shadow: 0 30px 90px rgba(0,0,0,.55); animation: soraDialogIn .2s ease both; }
        .sora-dialog-close { position: absolute; top: 18px; right: 18px; width: 34px; height: 34px; display: grid; place-items: center; color: #9ba9bc; background: #1a2636; border: 1px solid #334258; border-radius: 9px; cursor: pointer; }
        .sora-dialog-close svg { width: 17px; height: 17px; }
        .sora-dialog-topline, .sora-dialog-section-title { color: #8fa0b6; font: 600 10px "Orbitron", sans-serif; letter-spacing: .16em; }
        .sora-dialog-identity { display: flex; align-items: center; gap: 18px; margin: 21px 0 20px; }
        .sora-region-dialog { min-width: 0; height: 23px; font-size: 9px; }
        .sora-dialog-name-block h2 { margin: 8px 0 3px; font: 700 20px "Orbitron", sans-serif; overflow-wrap: anywhere; }
        .sora-dialog-name-block p { margin: 0; color: #8797ac; font-size: 13px; }
        .sora-dialog-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 21px; }
        .sora-dialog-stats > div { padding: 12px; background: #162233; border: 1px solid #29394e; border-radius: 9px; }
        .sora-dialog-stats span { display: block; color: #8291a6; font-size: 11px; }
        .sora-dialog-stats strong { display: block; margin-top: 5px; color: #dfe6f0; font: 700 15px "Orbitron", sans-serif; }
        .sora-dialog-stats small { font-size: 9px; color: #9caabe; }
        .sora-dialog-section-title { margin-bottom: 10px; }
        .sora-dialog-kits { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
        .sora-dialog-kit { min-width: 0; display: flex; align-items: center; gap: 8px; padding: 8px; border: 1px solid rgba(131,153,185,.12); background: rgba(130,151,180,.035); border-radius: 8px; }
        .sora-dialog-kit img { width: 20px; height: 20px; object-fit: contain; image-rendering: pixelated; }
        .sora-dialog-kit > span:nth-child(2) { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #a8b5c7; font-size: 12px; font-weight: 700; }
        .sora-dialog-kit .sora-tier { min-width: 28px; height: 21px; }
        .sora-dialog-note { margin: 14px 0 18px; padding-left: 10px; border-left: 2px solid rgba(193,119,243,.48); color: #8797ac; font-size: 12px; line-height: 1.5; }
        .sora-dialog-done { width: 100%; height: 42px; color: #e8d7f5; background: rgba(193,119,243,.13); border: 1px solid rgba(193,119,243,.35); border-radius: 9px; font: 700 12px "Orbitron", sans-serif; cursor: pointer; }
        .sora-dialog-done:hover { background: rgba(193,119,243,.2); }
        @keyframes soraFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes soraDialogIn { from { opacity: 0; transform: translateY(8px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @media (max-width: 900px) {
          .sora-bust-root { padding: 20px 16px 48px; }
          .sora-topbar { gap: 16px; }
          .sora-brand { min-width: 155px; }
          .sora-top-nav { gap: 18px; }
          .sora-table-head, .sora-player-row { grid-template-columns: 43px minmax(158px, 1.4fr) 75px repeat(7, minmax(45px, .58fr)); padding-left: 9px; padding-right: 9px; }
          .sora-tier { min-width: 34px; font-size: 9px; }
        }
        @media (max-width: 680px) {
          .sora-bust-root { padding: 12px 10px 38px; }
          .sora-topbar { flex-wrap: wrap; gap: 11px; padding: 10px; }
          .sora-brand { min-width: 0; flex: 1; }
          .sora-brand-mark { width: 36px; height: 36px; }
          .sora-brand-name { font-size: 13px; }
          .sora-brand-sub { font-size: 9px; }
          .sora-top-nav { order: 3; width: 100%; justify-content: center; gap: 34px; border-top: 1px solid var(--sora-line-soft); padding-top: 6px; font-size: 13px; }
          .sora-top-nav { gap: 13px; flex-wrap: wrap; }
          .sora-search { width: 42px; height: 38px; }
          .sora-search input { height: 38px; color: transparent; padding-left: 36px; }
          .sora-search input:focus, .sora-search input:not(:placeholder-shown) { position: absolute; z-index: 3; right: 0; width: min(78vw, 280px); color: var(--sora-ink); }
          .sora-content { margin-top: 25px; }
          .sora-heading-line { align-items: start; margin-bottom: 14px; }
          .sora-heading-line h1 { font-size: 23px; }
          .sora-heading-line p { max-width: 230px; font-size: 12px; }
          .sora-roster-count { padding: 6px 8px; margin-top: 3px; font-size: 9px; }
          .sora-filter-panel { gap: 6px; padding: 10px; }
          .sora-filter-label { width: 100%; margin-bottom: 1px; }
          .sora-filter-button { min-width: 38px; height: 38px; padding: 4px 7px; }
          .sora-filter-button img { width: 20px; height: 20px; }
          .sora-filter-overall { min-width: 85px; }
          .sora-filter-spacer { flex: 1; }
          .sora-info-button { height: 34px; padding: 0 9px; font-size: 11px; }
          .sora-table-wrap { overflow-x: auto; }
          .sora-table-head, .sora-player-row { min-width: 815px; grid-template-columns: 43px 180px 78px repeat(7, 68px); }
          .sora-table-head { min-height: 38px; }
          .sora-player-row { min-height: 63px; }
          .sora-footnote { flex-direction: column; gap: 3px; line-height: 1.45; }
          .sora-register-bar { align-items:flex-start; flex-direction:column; padding:13px; gap:12px; }
          .sora-register-actions { width:100%; }
          .sora-register-actions a { flex:1; }
          .sora-account-name { display:none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sora-bust-root *, .sora-bust-root *::before, .sora-bust-root *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
        }
      `}</style>

      <div className="sora-shell">
        <header className="sora-topbar">
          <div className="sora-brand" aria-label="Wolf rankings">
            <span className="sora-brand-mark"><WolfMark /></span>
            <span>
              <span className="sora-brand-name">WOLF</span>
              <span className="sora-brand-sub">PvP rankings</span>
            </span>
          </div>
          <nav className="sora-top-nav" aria-label="Main navigation">
            <a href="#top">Home</a>
            <a href="#rankings" className="is-current" aria-current="page">Rankings</a>
            <a href="https://discord.gg/agT4gm7fFT" target="_blank" rel="noopener noreferrer">Discord</a>
            {isLoaded && isSignedIn ? (
              <>
                {["admin", "helper", "tester"].includes(accountQuery.data?.role ?? "user") && <Link className="sora-account-link" href="/admin">Manage tiers</Link>}
                <span className="sora-account-name">{user?.username || user?.firstName || "Account"}</span>
                <button className="sora-signout" type="button" onClick={() => signOut({ redirectUrl: basePath || "/" })}>Sign out</button>
              </>
            ) : isLoaded ? (
              <>
                <a className="sora-account-link" href={`${basePath}/sign-up`}>Register</a>
                <a href={`${basePath}/sign-in`}>Sign in</a>
              </>
            ) : null}
          </nav>
          <label className="sora-search">
            <SearchMark />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search player..."
              aria-label="Search players"
            />
          </label>
        </header>

        <section className="sora-content" id="rankings" aria-labelledby="sora-page-title">
          <div className="sora-heading-line">
            <div>
              <div className="sora-eyebrow"><span className="sora-live-dot" /> EUROPA PLAYER INDEX</div>
              <h1 id="sora-page-title">Wolf Rankings</h1>
              <p>Current players and recorded kit results.</p>
            </div>
            <div className="sora-roster-count">{visiblePlayers.length} PLAYERS</div>
          </div>
          {playersQuery.isError ? (
            <p className="sora-roster-status" role="status">Live data is unavailable; showing the saved roster snapshot.</p>
          ) : playersQuery.isLoading ? (
            <p className="sora-roster-status" role="status">Loading live player records…</p>
          ) : null}

          <div className="sora-filter-panel" aria-label="Filter by kit">
            <span className="sora-filter-label">Leaderboard view</span>
            <button
              type="button"
              className="sora-filter-button sora-filter-overall"
              aria-pressed={activeKit === "overall"}
              onClick={() => {
                playClickSound();
                setActiveKit("overall");
                setQuery("");
              }}
            >
              <CrownMark /> <span>Overall</span>
            </button>
            {ALL_TIERS.map((kit) => (
              <button
                type="button"
                key={kit}
                className="sora-filter-button"
                aria-pressed={activeKit === kit}
                aria-label={`Show ${TIER_LABELS[kit]} rankings`}
                title={TIER_LABELS[kit]}
                onClick={() => {
                  playClickSound();
                  setActiveKit(kit);
                  setQuery("");
                }}
              >
                <img src={tierIcons[kit]} alt="" />
                <span className="sora-kit-button-label">{TIER_LABELS[kit]}</span>
              </button>
            ))}
            <span className="sora-filter-spacer" />
            <button
              className="sora-info-button"
              type="button"
              onClick={() => setShowInformation(true)}
            >
              <InfoMark /> Information
            </button>
          </div>

          <div className="sora-table-wrap" role="region" aria-label="Player leaderboard" tabIndex={0}>
            <div className="sora-table-head" aria-hidden="true">
              <span className="sora-column-title">Rank</span>
              <span className="sora-column-title">Player</span>
              <span className="sora-column-title">Region</span>
              {ALL_TIERS.map((kit) => (
                <span className={`sora-kit-head ${activeKit === kit ? "is-active" : ""}`} key={kit} title={TIER_LABELS[kit]}>
                  <img src={tierIcons[kit]} alt="" />
                </span>
              ))}
            </div>
            {visiblePlayers.length > 0 ? visiblePlayers.map((player) => {
              const position = getPlayerPosition(player, activeKit, roster);
              return (
              <button
                type="button"
                key={player.name}
                className="sora-player-row"
                onClick={() => setSelectedPlayer(player)}
                aria-label={`Open details for ${player.name}, ${player.region}, ${position ? `rank ${position}` : "unranked"}`}
              >
                <span className="sora-rank" aria-label={position ? `Rank ${position}` : "Unranked"}>
                  {position ? `${position}.` : "—"}
                </span>
                <span className="sora-player-cell">
                  <Bust player={player} />
                  <span>
                    <span className="sora-player-name">{player.name}</span>
                    <span className="sora-player-meta">
                      {hasTierRecord(player) ? `${getPlayerPoints(player)} points overall` : "Awaiting tier results"}
                    </span>
                  </span>
                </span>
                <span title={player.region}>
                  <span className="sora-region">{getRegionShortName(player.region)}</span>
                </span>
                {ALL_TIERS.map((kit) => (
                  <span className={`sora-tier-cell ${activeKit === kit ? "is-active" : ""}`} key={kit}>
                    <TierMark tier={player.tiers[kit]} />
                  </span>
                ))}
              </button>
              );
            }) : (
              <div className="sora-empty-state">
                <div>
                  <span className="sora-empty-icon"><SearchMark /></span>
                  <strong>
                    {activeKit === "overall" ? "No players found" : `No ${TIER_LABELS[activeKit]} rankings yet`}
                  </strong>
                  <span>
                    {activeKit === "overall"
                      ? "Try another player name or skin alias."
                      : "No tier results have been recorded for this kit yet."}
                  </span>
                </div>
              </div>
            )}
          </div>
          <div className="sora-footnote">
            <span><strong>—</strong> means no tier result has been recorded.</span>
            <span>Player records only · no estimated placements</span>
          </div>
          {!isSignedIn && isLoaded && (
            <div className="sora-register-bar">
              <div className="sora-register-copy">
                <strong>Help manage the player rankings</strong>
                <span>Create an account to join the rankings. Sevn's account manages staff and tiers.</span>
              </div>
              <div className="sora-register-actions">
                <a href={`${basePath}/sign-up`}>Create account</a>
                <a href={`${basePath}/sign-in`}>Sign in</a>
              </div>
            </div>
          )}
        </section>
      </div>

      {showInformation ? (
        <div
          className="sora-dialog-scrim"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowInformation(false);
          }}
        >
          <section className="sora-dialog" role="dialog" aria-modal="true" aria-labelledby="sora-information-title">
            <button className="sora-dialog-close" type="button" onClick={() => setShowInformation(false)} aria-label="Close scoring information"><CloseMark /></button>
            <div className="sora-dialog-topline">HOW THE BOARD WORKS</div>
            <h2 id="sora-information-title" style={{ margin: "14px 42px 10px 0", font: '700 20px "Orbitron", sans-serif' }}>Scoring & placements</h2>
            <p style={{ color: "#a0aec0", lineHeight: 1.65, fontSize: 14, margin: "0 0 15px" }}>
              Overall score is the sum of the published point value for each kit tier on a player record. A kit without a published tier contributes no points.
            </p>
            <div className="sora-dialog-stats">
               <div><span>Visible roster</span><strong>{roster.length} players</strong></div>
               <div><span>Recorded tiers</span><strong>{recordedTierCount}</strong></div>
            </div>
            <p className="sora-dialog-note">
              {recordedTierCount === 0
                ? "The current records contain no kit tier results, so there is no verified score or ranking order to display. Rank and tier markers stay unassigned rather than estimating results."
                : "Only published kit tier results contribute to scores and placements. Unranked kits do not add points."}
            </p>
            <button className="sora-dialog-done" type="button" onClick={() => setShowInformation(false)}>Back to leaderboard</button>
          </section>
        </div>
      ) : (
        <PlayerDialog
          player={selectedPlayer}
          position={selectedPlayerPosition}
          onClose={() => setSelectedPlayer(null)}
        />
      )}
    </main>
  );
}
