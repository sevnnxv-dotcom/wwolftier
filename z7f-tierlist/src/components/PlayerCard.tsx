import { useState } from "react";
import { Player, getSkinUrl, getPlayerPoints } from "@/data/players";
import { playClickSound } from "@/lib/sounds";

type PlayerCardProps = {
  player: Player;
  rank: number;
  onClick: () => void;
};

export function PlayerCard({ player, rank, onClick }: PlayerCardProps) {
  const [imgError, setImgError] = useState(false);
  const points = getPlayerPoints(player);

  const rankColors = [
    "from-yellow-400 to-yellow-600",
    "from-gray-300 to-gray-500",
    "from-amber-600 to-amber-800",
  ];

  const rankColor = rank <= 3 ? rankColors[rank - 1] : "from-red-600 to-red-800";

  return (
    <button
      data-testid={`player-card-${player.name}`}
      onClick={() => { playClickSound(); onClick(); }}
      className="w-full text-left group"
    >
      <div className="relative flex items-center gap-4 px-5 py-4 rounded-xl border border-white/5 bg-white/[0.03] hover:bg-white/[0.06] hover:border-red-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/10 hover:-translate-y-0.5">
        <div className={`flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br ${rankColor} flex items-center justify-center font-bold text-white text-sm font-orbitron shadow-md`}>
          {rank}
        </div>

        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-lg overflow-hidden border-2 border-white/10 group-hover:border-red-500/40 transition-colors duration-300 shadow-md">
            {!imgError ? (
              <img
                src={getSkinUrl(player)}
                alt={player.name}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
                data-testid={`img-skin-${player.name}`}
              />
            ) : (
              <div className="w-full h-full bg-red-900/50 flex items-center justify-center text-red-300 text-lg font-bold">
                {player.name[0]}
              </div>
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-green-400 border-2 border-background" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              data-testid={`text-playername-${player.name}`}
              className="font-bold text-white text-base tracking-wide group-hover:text-red-300 transition-colors duration-300 font-orbitron truncate"
            >
              {player.name}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-muted-foreground">{player.region}</span>
            <span className="text-muted-foreground/30">·</span>
            <span className="text-xs text-red-400/70">{Object.keys(player.tiers).length} tiers</span>
          </div>
        </div>

        <div className="flex-shrink-0 text-right">
          <div
            data-testid={`text-points-${player.name}`}
            className="font-bold text-lg text-red-300 font-orbitron tracking-wide"
          >
            {points}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-widest">pts</div>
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
