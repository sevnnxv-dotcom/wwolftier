import { useState, useEffect } from "react";
import { Player, getSkinUrl, getPlayerPoints, tierIcons, getTierColor, ALL_TIERS, TIER_LABELS, formatTierLabel } from "@/data/players";
import { playEmptyClickSound } from "@/lib/sounds";

type PlayerPopupProps = {
  player: Player | null;
  onClose: () => void;
};

export function PlayerPopup({ player, onClose }: PlayerPopupProps) {
  const [visible, setVisible] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (player) {
      setImgError(false);
      requestAnimationFrame(() => {
        setVisible(true);
      });
    } else {
      setVisible(false);
    }
  }, [player]);

  if (!player) return null;

  const points = getPlayerPoints(player);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      playEmptyClickSound();
      handleClose();
    }
  };

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 250);
  };

  return (
    <div
      data-testid="popup-backdrop"
      onClick={handleBackdropClick}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-250 ${
        visible ? "bg-black/70 backdrop-blur-sm" : "bg-black/0 backdrop-blur-none pointer-events-none"
      }`}
      style={{ backdropFilter: visible ? "blur(8px)" : "blur(0px)" }}
    >
      <div
        className={`relative w-full max-w-md transition-all duration-250 ${
          visible ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-4"
        }`}
        data-testid="popup-card"
      >
        <div className="relative rounded-2xl border border-red-500/20 bg-[hsl(0,10%,8%)] shadow-2xl shadow-red-500/20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 via-transparent to-red-900/5 pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent" />

          <div className="relative p-6">
            <button
              data-testid="button-close-popup"
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-muted-foreground hover:text-white transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-red-500/30 shadow-lg shadow-red-500/20">
                  {!imgError ? (
                    <img
                      src={getSkinUrl(player)}
                      alt={player.name}
                      className="w-full h-full object-cover"
                      onError={() => setImgError(true)}
                      data-testid="img-popup-skin"
                    />
                  ) : (
                    <div className="w-full h-full bg-red-900/50 flex items-center justify-center text-red-200 text-3xl font-bold">
                      {player.name[0]}
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-[hsl(0,10%,8%)]" />
              </div>

              <div>
                <h2
                  data-testid="text-popup-playername"
                  className="text-2xl font-bold text-white tracking-wide font-orbitron"
                >
                  {player.name}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-muted-foreground">{player.region}</span>
                  <span className="text-muted-foreground/30">·</span>
                  <span className="text-sm font-bold text-red-400 font-orbitron">{points} pts</span>
                </div>
              </div>
            </div>

            <div className="mb-5">
              <h3 className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">Tiers</h3>
              <div className="grid grid-cols-2 gap-2" data-testid="tiers-grid">
                {ALL_TIERS.map((key) => {
                  const level = player.tiers[key] ?? "Unranked";
                  const isUnranked = level === "Unranked";
                  const iconUrl = tierIcons[key];
                  const tierColor = getTierColor(level);
                  return (
                    <div
                      key={key}
                      data-testid={`tier-box-${key}`}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors duration-200 ${
                        isUnranked
                          ? "border-white/[0.03] bg-white/[0.015] opacity-50"
                          : "border-white/5 bg-white/[0.03] hover:bg-white/[0.05]"
                      }`}
                    >
                      {iconUrl && (
                        <div className="w-7 h-7 flex-shrink-0 rounded-lg bg-white/5 p-1 flex items-center justify-center">
                          <img
                            src={iconUrl}
                            alt={TIER_LABELS[key]}
                            className="w-full h-full object-contain"
                            style={{ filter: isUnranked ? "brightness(0.4) saturate(0)" : "brightness(0.9) saturate(0.8)" }}
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-muted-foreground uppercase tracking-wider truncate">{TIER_LABELS[key]}</div>
                        <div
                          className="text-sm font-bold font-orbitron tracking-wide"
                          style={{ color: tierColor }}
                        >
                          {formatTierLabel(level)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              data-testid="button-close-popup-bottom"
              onClick={handleClose}
              className="w-full py-3 px-4 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/20 hover:border-red-500/40 text-red-300 font-bold uppercase tracking-widest text-sm transition-all duration-200 font-orbitron"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
