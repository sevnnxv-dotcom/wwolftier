import { useState, useMemo } from "react";
import { players, Player, getPlayerPoints, tierIcons, getSkinUrl, formatTierLabel, ALL_TIERS, TIER_LABELS } from "@/data/players";
import { PlayerCard } from "@/components/PlayerCard";
import { PlayerPopup } from "@/components/PlayerPopup";
import { playClickSound, playEmptyClickSound } from "@/lib/sounds";

const sorted = [...players].sort((a, b) => getPlayerPoints(b) - getPlayerPoints(a));

type Kit = "overall" | typeof ALL_TIERS[number];

function getTierNumber(tier: string): number | null {
  const match = tier.match(/\d/);
  return match ? parseInt(match[0]) : null;
}

function isHT(tier: string): boolean {
  return tier.startsWith("H") || tier.startsWith("P");
}

const TIER_HEADERS: Record<number, { label: string; trophy: string; bg: string; border: string; text: string }> = {
  1: { label: "Tier 1", trophy: "🏆", bg: "from-yellow-500/20 to-yellow-700/10", border: "border-yellow-500/40", text: "text-yellow-400" },
  2: { label: "Tier 2", trophy: "🏆", bg: "from-slate-400/15 to-slate-600/10", border: "border-slate-400/30", text: "text-slate-300" },
  3: { label: "Tier 3", trophy: "🏆", bg: "from-amber-700/20 to-amber-900/10", border: "border-amber-700/40", text: "text-amber-600" },
  4: { label: "Tier 4", trophy: "", bg: "from-white/[0.04] to-white/[0.02]", border: "border-white/10", text: "text-white/70" },
  5: { label: "Tier 5", trophy: "", bg: "from-white/[0.03] to-white/[0.01]", border: "border-white/5", text: "text-white/50" },
};

function KitView({ kit, onPlayerClick }: { kit: typeof ALL_TIERS[number]; onPlayerClick: (p: Player) => void }) {
  const grouped = useMemo(() => {
    const map = new Map<number, Player[]>();
    for (const player of players) {
      const tier = player.tiers[kit];
      if (!tier) continue;
      const num = getTierNumber(tier);
      if (num === null) continue;
      if (!map.has(num)) map.set(num, []);
      map.get(num)!.push(player);
    }
    for (const [, list] of map) {
      list.sort((a, b) => {
        const ta = a.tiers[kit] ?? "";
        const tb = b.tiers[kit] ?? "";
        if (isHT(ta) && !isHT(tb)) return -1;
        if (!isHT(ta) && isHT(tb)) return 1;
        return 0;
      });
    }
    return map;
  }, [kit]);

  const tierNums = Array.from(grouped.keys()).sort((a, b) => a - b);

  if (tierNums.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground/40 text-sm tracking-wide">
        No players ranked in this kit yet
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {tierNums.map((num) => {
        const header = TIER_HEADERS[num] ?? TIER_HEADERS[5];
        const list = grouped.get(num) ?? [];
        return (
          <div key={num} className={`flex-shrink-0 w-48 rounded-2xl border bg-gradient-to-b ${header.bg} ${header.border} overflow-hidden`}>
            <div className={`px-4 py-3 border-b ${header.border} flex items-center gap-2`}>
              {header.trophy && <span className="text-base">{header.trophy}</span>}
              <span className={`font-bold font-orbitron text-sm tracking-wide ${header.text}`}>
                {header.label}
              </span>
            </div>
            <div className="divide-y divide-white/5">
              {list.map((player) => {
                const tier = player.tiers[kit] ?? "";
                return (
                  <button
                    key={player.name}
                    onClick={() => { playClickSound(); onPlayerClick(player); }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-white/[0.05] transition-colors duration-150 group text-left"
                  >
                    <img
                      src={getSkinUrl(player)}
                      alt={player.name}
                      className="w-7 h-7 rounded-md flex-shrink-0 border border-white/10"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-white/80 group-hover:text-white truncate font-orbitron">
                        {player.name}
                      </div>
                      <div className="text-[10px] text-muted-foreground/50 truncate">
                        {formatTierLabel(tier)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function GuestCard({ name, onClick }: { name: string; onClick: () => void }) {
  const [imgError, setImgError] = useState(false);
  const skinUrl = `https://mc-heads.net/avatar/${name}`;
  return (
    <button
      onClick={() => { playClickSound(); onClick(); }}
      className="w-full text-left group"
    >
      <div className="relative flex items-center gap-4 px-5 py-4 rounded-xl border border-dashed border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:border-red-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/10 hover:-translate-y-0.5">
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground/50 text-xs font-orbitron">
          ?
        </div>
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-lg overflow-hidden border-2 border-white/10 group-hover:border-red-500/40 transition-colors duration-300 shadow-md">
            {!imgError ? (
              <img src={skinUrl} alt={name} className="w-full h-full object-cover" onError={() => setImgError(true)} />
            ) : (
              <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/30 text-lg font-bold">{name[0]}</div>
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-bold text-white text-base tracking-wide group-hover:text-red-300 transition-colors duration-300 font-orbitron truncate block">
            {name}
          </span>
          <span className="text-xs text-muted-foreground/50 italic">Unregistered — click to preview</span>
        </div>
        <div className="flex-shrink-0 ml-2 text-red-500/40 group-hover:text-red-400 transition-colors duration-300">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </button>
  );
}

export default function Home() {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [search, setSearch] = useState("");
  const [activeKit, setActiveKit] = useState<Kit>("overall");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((p) => p.name.toLowerCase().includes(q));
  }, [search]);

  const searchTerm = search.trim();
  const isExactMatch = filtered.some((p) => p.name.toLowerCase() === searchTerm.toLowerCase());
  const showGuestCard = searchTerm.length > 1 && !isExactMatch;

  const guestPlayer: Player | null = showGuestCard ? {
    name: searchTerm,
    power: 0,
    region: "Unregistered",
    tiers: {},
  } : null;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden" onClick={(e) => { if (e.target === e.currentTarget) playEmptyClickSound(); }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-red-600/5 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] rounded-full bg-red-900/5 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.015]" style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 39px, hsl(0 85% 55% / 0.3) 39px, hsl(0 85% 55% / 0.3) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, hsl(0 85% 55% / 0.3) 39px, hsl(0 85% 55% / 0.3) 40px)`
        }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">

        <div className="flex items-start justify-between gap-4 mb-8">
          <a
            href="https://discord.gg/agT4gm7fFT"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClickSound()}
            className="flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 hover:border-indigo-400/50 transition-all duration-200 group mt-1"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-indigo-400 group-hover:text-indigo-300 transition-colors">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.033.056a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
            </svg>
            <span className="text-sm font-semibold text-indigo-300 group-hover:text-indigo-200 transition-colors font-orbitron tracking-wide">Discord</span>
          </a>

          <div className="flex-1 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-500/20 bg-red-500/5 text-red-400 text-xs uppercase tracking-widest font-semibold mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              Europa Region
            </div>
            <h1
              className="text-5xl font-black tracking-wider text-white font-orbitron mb-2"
              style={{ textShadow: "0 0 40px hsl(0 85% 55% / 0.4), 0 0 80px hsl(0 85% 55% / 0.2)" }}
            >
              WOLF{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">
                TIERS
              </span>
            </h1>
            <p className="text-muted-foreground text-sm mt-2 tracking-wide">
              Top Minecraft PvP players ranked by performance
            </p>
          </div>

          {activeKit === "overall" && (
            <div className="flex-shrink-0 mt-1">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 pointer-events-none" width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  placeholder="Search player..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-44 pl-8 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-muted-foreground/40 focus:outline-none focus:border-red-500/40 focus:bg-white/[0.06] transition-all duration-200 font-sans"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => { playClickSound(); setActiveKit("overall"); }}
            className={`flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-xl border transition-all duration-200 ${
              activeKit === "overall"
                ? "border-red-500/50 bg-red-500/15 text-white"
                : "border-white/5 bg-white/[0.02] text-muted-foreground hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
            <span className="text-[11px] font-semibold tracking-wide">Overall</span>
          </button>

          {ALL_TIERS.map((kit) => (
            <button
              key={kit}
              onClick={() => { playClickSound(); setActiveKit(kit); setSearch(""); }}
              className={`flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-xl border transition-all duration-200 ${
                activeKit === kit
                  ? "border-red-500/50 bg-red-500/15 text-white"
                  : "border-white/5 bg-white/[0.02] text-muted-foreground hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <img
                src={tierIcons[kit]}
                alt={TIER_LABELS[kit]}
                className="w-5 h-5 object-contain"
              />
              <span className="text-[11px] font-semibold tracking-wide">{TIER_LABELS[kit]}</span>
            </button>
          ))}
        </div>

        {activeKit === "overall" ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs text-muted-foreground uppercase tracking-widest">
                {filtered.length} {search ? "found" : "Players"}
              </span>
              <span className="text-xs text-muted-foreground uppercase tracking-widest">Points</span>
            </div>
            <div className="space-y-2">
              {filtered.map((player) => (
                <PlayerCard
                  key={player.name}
                  player={player}
                  rank={sorted.indexOf(player) + 1}
                  onClick={() => setSelectedPlayer(player)}
                />
              ))}
              {guestPlayer && (
                <GuestCard
                  name={guestPlayer.name}
                  onClick={() => setSelectedPlayer(guestPlayer)}
                />
              )}
              {filtered.length === 0 && !guestPlayer && (
                <div className="text-center py-12 text-muted-foreground/40 text-sm tracking-wide">
                  No players found for "{search}"
                </div>
              )}
            </div>
          </>
        ) : (
          <KitView kit={activeKit} onPlayerClick={setSelectedPlayer} />
        )}

        <div className="mt-8 text-center text-xs text-muted-foreground/40 tracking-wider">
          Click a player to view their full tier breakdown
        </div>
      </div>

      <PlayerPopup
        player={selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
      />
    </div>
  );
}
