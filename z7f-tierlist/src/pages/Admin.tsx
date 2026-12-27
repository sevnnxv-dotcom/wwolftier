import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetCurrentAccountQueryKey,
  getGetPlayersQueryKey,
  useGetCurrentAccount,
  useAssignPlayerTier,
  useCreatePlayer,
  useDeletePlayer,
  useGetPlayers,
  useRemovePlayerTier,
  useUpdatePlayer,
  type Kit,
  type Player,
  type Tier,
} from "@workspace/api-client-react";
import { ArrowLeft, Check, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { ALL_TIERS, TIER_LABELS, TIER_POINTS, formatTierLabel, tierIcons } from "@/data/players";
import StaffAccess from "@/pages/StaffAccess";

const TIER_OPTIONS = Object.keys(TIER_POINTS) as Tier[];
const TESTER_TIER_OPTIONS = ["LT5", "HT5", "LT4", "HT4", "PHT4", "LT3", "PLT3"] as Tier[];
const KIT_OPTIONS = ALL_TIERS as readonly Kit[];

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export default function Admin() {
  const queryClient = useQueryClient();
  const accountQuery = useGetCurrentAccount({
    query: { queryKey: getGetCurrentAccountQueryKey(), retry: false },
  });
  const role = accountQuery.data?.role ?? "user";
  const isTester = role === "tester";
  const isAdmin = role === "admin";
  const canManageRoster = role === "admin" || role === "helper";
  const tierOptions = isTester ? TESTER_TIER_OPTIONS : TIER_OPTIONS;
  const playersQuery = useGetPlayers({
    query: { refetchInterval: 15_000, queryKey: getGetPlayersQueryKey() },
  });
  const players = playersQuery.data ?? [];
  const [showPlayerForm, setShowPlayerForm] = useState(true);
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [skinName, setSkinName] = useState("");
  const [region, setRegion] = useState("Europa");
  const [power, setPower] = useState("0");
  const [tierPlayer, setTierPlayer] = useState("");
  const [kit, setKit] = useState<Kit>("sword");
  const [tier, setTier] = useState<Tier>("LT5");
  const [notice, setNotice] = useState("");

  const invalidatePlayers = async () => {
    await queryClient.invalidateQueries({ queryKey: getGetPlayersQueryKey() });
  };

  const createPlayer = useCreatePlayer({
    mutation: {
      onSuccess: async () => {
        await invalidatePlayers();
        setNotice(`${playerName.trim()} added to the roster.`);
        resetPlayerForm();
      },
    },
  });
  const updatePlayer = useUpdatePlayer({
    mutation: {
      onSuccess: async () => {
        await invalidatePlayers();
        setNotice("Player details updated.");
        resetPlayerForm();
      },
    },
  });
  const deletePlayer = useDeletePlayer({ mutation: { onSuccess: invalidatePlayers } });
  const assignTier = useAssignPlayerTier({
    mutation: {
      onSuccess: async () => {
        await invalidatePlayers();
        setNotice(`${TIER_LABELS[kit]} tier saved for ${tierPlayer}.`);
      },
    },
  });
  const removeTier = useRemovePlayerTier({
    mutation: {
      onSuccess: async () => {
        await invalidatePlayers();
        setNotice("Tier removed from the leaderboard.");
      },
    },
  });

  const mutationError =
    createPlayer.error ||
    updatePlayer.error ||
    deletePlayer.error ||
    assignTier.error ||
    removeTier.error;

  const tierRecords = useMemo(
    () =>
      players.flatMap((player) =>
        KIT_OPTIONS.flatMap((playerKit) =>
          player.tiers[playerKit]
            ? [{ player, kit: playerKit, tier: player.tiers[playerKit] as Tier }]
            : [],
        ),
      ),
    [players],
  );

  useEffect(() => {
    if (!tierPlayer && players.length) setTierPlayer(players[0].name);
  }, [players, tierPlayer]);

  useEffect(() => {
    if (isTester && !TESTER_TIER_OPTIONS.includes(tier)) setTier("LT3");
  }, [isTester, tier]);

  function resetPlayerForm() {
    setEditingPlayer(null);
    setPlayerName("");
    setSkinName("");
    setRegion("Europa");
    setPower("0");
    setShowPlayerForm(false);
  }

  function beginEditing(player: Player) {
    setEditingPlayer(player.name);
    setPlayerName(player.name);
    setSkinName(player.skinName ?? "");
    setRegion(player.region);
    setPower(String(player.power));
    setShowPlayerForm(true);
    setNotice("");
  }

  function submitPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    const data = {
      name: playerName.trim(),
      skinName: skinName.trim() || null,
      power: Number(power),
      region: region.trim(),
    };
    if (editingPlayer) {
      updatePlayer.mutate({ name: editingPlayer, data });
    } else {
      createPlayer.mutate({ data });
    }
  }

  function submitTier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    assignTier.mutate({ name: tierPlayer, data: { kit, tier } });
  }

  function handleDeletePlayer(player: Player) {
    if (!window.confirm(`Remove ${player.name} and all of their tiers?`)) return;
    setNotice("");
    deletePlayer.mutate({ name: player.name });
  }

  return (
    <main className="admin-page">
      <style>{`
        .admin-page {
          --admin-bg: #0b111b;
          --admin-panel: #111a27;
          --admin-panel-raised: #151f2e;
          --admin-border: #263244;
          --admin-ink: #e8edf6;
          --admin-muted: #96a5ba;
          --admin-violet: #c177f3;
          min-height: 100dvh;
          padding: 30px 20px 60px;
          color: var(--admin-ink);
          background: radial-gradient(ellipse at 48% -20%, rgba(91,116,160,.12), transparent 48%), var(--admin-bg);
          font-family: "Rajdhani", sans-serif;
        }
        .admin-page * { box-sizing: border-box; }
        .admin-shell { width: min(100%, 1080px); margin: 0 auto; }
        .admin-topbar, .admin-panel {
          background: rgba(17,26,39,.92);
          border: 1px solid var(--admin-border);
          border-radius: 13px;
          box-shadow: 0 12px 38px rgba(1,6,14,.16);
        }
        .admin-topbar { display:flex; align-items:center; justify-content:space-between; gap:18px; padding:16px 20px; }
        .admin-back { display:inline-flex; align-items:center; gap:8px; color:#aebbd0; text-decoration:none; font-size:14px; font-weight:700; }
        .admin-back:hover { color:#fff; }
        .admin-title { display:flex; align-items:center; gap:12px; }
        .admin-shield { display:grid; place-items:center; width:40px; height:40px; color:var(--admin-violet); border:1px solid #533b68; border-radius:10px; background:#251b31; }
        .admin-title h1 { margin:0; font:700 18px "Orbitron",sans-serif; }
        .admin-title p { margin:4px 0 0; color:var(--admin-muted); font-size:12px; }
        .admin-content { display:grid; gap:17px; margin-top:20px; }
        .admin-panel { padding:20px; }
        .admin-panel-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:17px; }
        .admin-panel-heading h2 { margin:0; font:700 15px "Orbitron",sans-serif; color:#e9edf5; }
        .admin-panel-heading p { margin:6px 0 0; color:var(--admin-muted); font-size:13px; }
        .admin-count { white-space:nowrap; padding:6px 9px; color:#c9d4e4; background:#172334; border:1px solid #2c3a4e; border-radius:7px; font:600 10px "Orbitron",sans-serif; }
        .admin-form-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; }
        .admin-field { display:grid; gap:6px; min-width:0; }
        .admin-field label { color:#aebbd0; font-size:12px; font-weight:700; }
        .admin-field input, .admin-field select {
          width:100%; height:40px; padding:0 11px; color:var(--admin-ink); background:#0b1420;
          border:1px solid #304056; border-radius:8px; outline:none; font:600 14px "Rajdhani",sans-serif;
        }
        .admin-field input:focus, .admin-field select:focus { border-color:var(--admin-violet); box-shadow:0 0 0 2px rgba(193,119,243,.14); }
        .admin-field select option { background:#111a27; }
        .admin-actions { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:14px; }
        .admin-button { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:38px; padding:0 12px; color:#dbe4f0; background:#192638; border:1px solid #34445b; border-radius:8px; cursor:pointer; font:700 12px "Rajdhani",sans-serif; transition:background .15s,border-color .15s; }
        .admin-button:hover { background:#23334a; border-color:#566780; }
        .admin-button:disabled { opacity:.55; cursor:not-allowed; }
        .admin-button-primary { color:#fff; background:#8344ad; border-color:#a366cb; }
        .admin-button-primary:hover { background:#9c59cd; border-color:#c177f3; }
        .admin-button-danger { color:#ffc5cc; background:#321d28; border-color:#663442; }
        .admin-button-danger:hover { background:#47232f; border-color:#9a4658; }
        .admin-button svg { width:15px; height:15px; }
        .admin-player-list, .admin-tier-list { display:grid; gap:8px; }
        .admin-list-row { display:grid; grid-template-columns:minmax(160px,1.4fr) minmax(90px,.7fr) minmax(110px,1fr) auto; align-items:center; gap:12px; padding:10px 11px; background:#0e1723; border:1px solid rgba(144,166,197,.12); border-radius:9px; }
        .admin-player-name { color:#e3eaf4; font-size:14px; font-weight:700; overflow-wrap:anywhere; }
        .admin-list-muted { color:#8796aa; font-size:12px; overflow-wrap:anywhere; }
        .admin-row-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:7px; }
        .admin-tier-row { display:grid; grid-template-columns:minmax(150px,1.2fr) minmax(112px,.8fr) minmax(70px,.5fr) auto; align-items:center; gap:11px; padding:9px 11px; background:#0e1723; border:1px solid rgba(144,166,197,.12); border-radius:9px; }
        .admin-kit-label { display:flex; align-items:center; gap:8px; color:#c2ccdb; font-size:13px; font-weight:700; }
        .admin-kit-label img { width:22px; height:22px; object-fit:contain; image-rendering:pixelated; }
        .admin-tier-pill { display:inline-grid; place-items:center; min-width:42px; padding:5px 7px; color:#ecd8fa; background:rgba(193,119,243,.13); border:1px solid rgba(193,119,243,.28); border-radius:7px; font:700 10px "Orbitron",sans-serif; }
        .admin-notice { padding:10px 12px; color:#a9ede5; background:rgba(39,123,117,.12); border:1px solid rgba(117,216,208,.24); border-radius:8px; font-size:13px; }
        .admin-error { padding:10px 12px; color:#ffc2ca; background:rgba(190,55,76,.12); border:1px solid rgba(235,97,118,.3); border-radius:8px; font-size:13px; }
        .admin-empty { padding:20px; color:#8c9bb0; background:#0e1723; border:1px dashed #344258; border-radius:9px; text-align:center; font-size:13px; }
        .admin-form-toggle { color:#d9b1f3; cursor:pointer; background:transparent; border:0; font:700 12px "Rajdhani",sans-serif; }
        .admin-staff-list { display:grid; gap:8px; margin-top:16px; }
        .admin-staff-row { display:grid; grid-template-columns:minmax(160px,1fr) auto auto; align-items:center; gap:12px; padding:10px 11px; background:#0e1723; border:1px solid rgba(144,166,197,.12); border-radius:9px; }
        .admin-staff-identity { display:flex; align-items:center; gap:9px; min-width:0; }
        .admin-staff-icon { display:grid; place-items:center; width:28px; height:28px; color:#d6a0fa; background:#251b31; border:1px solid #533b68; border-radius:8px; }
        .admin-staff-role { padding:5px 8px; color:#cdb2e6; background:#211a2d; border:1px solid #49345c; border-radius:7px; font-size:11px; font-weight:700; text-transform:capitalize; }
        @media (max-width:760px) {
          .admin-page { padding:14px 10px 40px; }
          .admin-topbar { align-items:flex-start; flex-wrap:wrap; padding:13px; }
          .admin-topbar .admin-back { order:2; width:100%; }
          .admin-panel { padding:14px; }
          .admin-form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .admin-list-row, .admin-tier-row, .admin-staff-row { grid-template-columns:1fr 1fr; }
          .admin-row-actions { grid-column:1/-1; justify-content:flex-start; }
        }
        @media (max-width:420px) {
          .admin-form-grid { grid-template-columns:1fr; }
          .admin-panel-heading { flex-direction:column; }
        }
      `}</style>

      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="admin-title">
            <span className="admin-shield"><ShieldCheck size={20} /></span>
            <span>
              <h1>Tier manager</h1>
              <p>{isTester ? "Assign tiers up to LT3." : "Manage the player roster and verified tiers."}</p>
            </span>
          </div>
          <Link className="admin-back" href="/portal"><ArrowLeft size={16} /> Back to rankings</Link>
        </header>

        <div className="admin-content">
          {notice && <div className="admin-notice" role="status">{notice}</div>}
          {mutationError && <div className="admin-error" role="alert">{getErrorMessage(mutationError)}</div>}
          {playersQuery.isError && <div className="admin-error" role="alert">Could not load the player roster: {getErrorMessage(playersQuery.error)}</div>}

          <section className="admin-panel" aria-labelledby="admin-tier-title">
            <div className="admin-panel-heading">
              <div>
                <h2 id="admin-tier-title">Add or change a kit tier</h2>
                <p>
                  Choose a player, kit, and tier. Saving an existing kit replaces its current tier.
                  {isTester && " Tester limit: LT3 or lower."}
                </p>
              </div>
              <span className="admin-count">{tierRecords.length} TIER RECORDS</span>
            </div>
            {players.length ? (
              <form onSubmit={submitTier}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label htmlFor="tier-player">Player</label>
                    <select id="tier-player" value={tierPlayer} onChange={(event) => setTierPlayer(event.target.value)} required>
                      {players.map((player) => <option key={player.name} value={player.name}>{player.name}</option>)}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label htmlFor="tier-kit">Kit</label>
                    <select id="tier-kit" value={kit} onChange={(event) => setKit(event.target.value as Kit)}>
                      {KIT_OPTIONS.map((playerKit) => <option key={playerKit} value={playerKit}>{TIER_LABELS[playerKit]}</option>)}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label htmlFor="tier-value">Tier</label>
                    <select id="tier-value" value={tier} onChange={(event) => setTier(event.target.value as Tier)}>
                      {tierOptions.map((tierOption) => <option key={tierOption} value={tierOption}>{formatTierLabel(tierOption)}</option>)}
                    </select>
                  </div>
                </div>
                <div className="admin-actions">
                  <button className="admin-button admin-button-primary" type="submit" disabled={assignTier.isPending}>
                    <Check /> {assignTier.isPending ? "Saving…" : "Save tier"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="admin-empty">{playersQuery.isLoading ? "Loading players…" : "Add a player first, then assign a kit tier."}</div>
            )}
          </section>

          {canManageRoster && <section className="admin-panel" aria-labelledby="admin-roster-title">
            <div className="admin-panel-heading">
              <div>
                <h2 id="admin-roster-title">Player roster</h2>
                <p>Add new players or edit existing profile details.</p>
              </div>
              <button className="admin-form-toggle" type="button" onClick={() => { setShowPlayerForm((visible) => !visible); setEditingPlayer(null); setNotice(""); }}>
                {showPlayerForm ? "Hide form" : "Add a player"}
              </button>
            </div>
            {showPlayerForm && (
              <form onSubmit={submitPlayer}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label htmlFor="player-name">Player name</label>
                    <input id="player-name" value={playerName} onChange={(event) => setPlayerName(event.target.value)} maxLength={64} required />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="player-skin">Skin name (optional)</label>
                    <input id="player-skin" value={skinName} onChange={(event) => setSkinName(event.target.value)} maxLength={64} placeholder="Uses player name if blank" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="player-region">Region</label>
                    <input id="player-region" value={region} onChange={(event) => setRegion(event.target.value)} maxLength={48} required />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="player-power">Power (0–100)</label>
                    <input id="player-power" type="number" min="0" max="100" step="1" value={power} onChange={(event) => setPower(event.target.value)} required />
                  </div>
                </div>
                <div className="admin-actions">
                  <button className="admin-button admin-button-primary" type="submit" disabled={createPlayer.isPending || updatePlayer.isPending}>
                    {editingPlayer ? <Pencil /> : <Plus />}
                    {createPlayer.isPending || updatePlayer.isPending ? "Saving…" : editingPlayer ? "Save player" : "Add player"}
                  </button>
                  {editingPlayer && <button className="admin-button" type="button" onClick={resetPlayerForm}>Cancel edit</button>}
                </div>
              </form>
            )}
            <div className="admin-player-list" style={{ marginTop: 16 }}>
              {playersQuery.isLoading && !players.length ? <div className="admin-empty">Loading players…</div> : players.map((player) => (
                <div className="admin-list-row" key={player.name}>
                  <div className="admin-player-name">{player.name}</div>
                  <div className="admin-list-muted">{player.region}</div>
                  <div className="admin-list-muted">{player.skinName || "Default skin"}</div>
                  <div className="admin-row-actions">
                    <button className="admin-button" type="button" onClick={() => beginEditing(player)}><Pencil /> Edit</button>
                    <button className="admin-button admin-button-danger" type="button" onClick={() => handleDeletePlayer(player)} disabled={deletePlayer.isPending}><Trash2 /> Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </section>}

          <section className="admin-panel" aria-labelledby="admin-current-tiers-title">
            <div className="admin-panel-heading">
              <div>
                <h2 id="admin-current-tiers-title">Published tier records</h2>
                <p>Edit a record by loading it into the tier form, or remove it from the leaderboard.</p>
              </div>
            </div>
            {tierRecords.length ? (
              <div className="admin-tier-list">
                {tierRecords.map(({ player, kit: playerKit, tier: currentTier }) => (
                  <div className="admin-tier-row" key={`${player.name}-${playerKit}`}>
                    <div className="admin-player-name">{player.name}</div>
                    <div className="admin-kit-label"><img src={tierIcons[playerKit]} alt="" />{TIER_LABELS[playerKit]}</div>
                    <span className="admin-tier-pill">{formatTierLabel(currentTier)}</span>
                    <div className="admin-row-actions">
                      <button className="admin-button" type="button" onClick={() => { setTierPlayer(player.name); setKit(playerKit); setTier(isTester && !TESTER_TIER_OPTIONS.includes(currentTier) ? "LT3" : currentTier); setNotice(`Editing ${player.name} · ${TIER_LABELS[playerKit]}.`); }}>
                        <Pencil /> Edit
                      </button>
                      <button className="admin-button admin-button-danger" type="button" onClick={() => { setNotice(""); removeTier.mutate({ name: player.name, kit: playerKit }); }} disabled={removeTier.isPending}>
                        <Trash2 /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-empty">{playersQuery.isLoading ? "Loading tier records…" : "No tiers have been published yet."}</div>
            )}
          </section>

          {isAdmin && <StaffAccess />}
        </div>
      </div>
    </main>
  );
}
