import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Swords, Target, TrendingUp, Shield, Users, Hash, Send } from 'lucide-react';
import { Player } from '../types';
import { calcRating, calcAvgHs, calcAvgAdr } from '../utils/storage';

// ─── Rating helpers ───────────────────────────────────────────

interface RatingMeta {
  label: string;
  color: string;           // bar fill colour (CSS value)
  textColor: string;       // tailwind text class
  isGodlike: boolean;
}

function getRatingMeta(rating: number): RatingMeta {
  if (rating >= 1.30) {
    return {
      label: 'Godlike',
      color: 'linear-gradient(90deg, #a855f7, #ec4899)',
      textColor: 'text-purple-400',
      isGodlike: true,
    };
  }
  if (rating >= 1.10) {
    return {
      label: 'Good',
      color: '#22c55e',
      textColor: 'text-green-400',
      isGodlike: false,
    };
  }
  if (rating >= 0.90) {
    return {
      label: 'Normal',
      color: '#eab308',
      textColor: 'text-yellow-400',
      isGodlike: false,
    };
  }
  return {
    label: 'Bad',
    color: '#ef4444',
    textColor: 'text-red-400',
    isGodlike: false,
  };
}

// ─── Stat tile ────────────────────────────────────────────────

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: string | number }> = ({
  icon,
  label,
  value,
}) => (
  <div className="flex flex-col items-center gap-1 bg-white/5 rounded-xl border border-white/10 py-4 px-3">
    <span className="text-white/40 mb-1">{icon}</span>
    <span className="text-white font-bold text-lg leading-none">{value}</span>
    <span className="text-white/40 text-xs text-center">{label}</span>
  </div>
);

// ─── Component ────────────────────────────────────────────────

interface Props {
  player: (Player & { _rating: number }) | null;
  onClose: () => void;
}

const PlayerProfile: React.FC<Props> = ({ player, onClose }) => {
  if (!player) return null;

  const rating = player._rating ?? calcRating(player);
  const meta = getRatingMeta(rating);
  const kd = (player.kills / Math.max(player.deaths, 1)).toFixed(2);
  const hs = calcAvgHs(player);
  const adr = calcAvgAdr(player);
  // Bar: 0–1.50 = 0–100%, capped at 100%; rating number itself is never capped
  const barWidth = Math.min((rating / 1.50) * 100, 100);

  return (
    <AnimatePresence>
      {player && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 22, stiffness: 280 }}
            onClick={e => e.stopPropagation()}
            className="bg-[#0d0d0d] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
          >
            {/* Header strip */}
            <div className="relative h-1.5 w-full">
              {meta.isGodlike ? (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500" />
              ) : (
                <div className="absolute inset-0" style={{ background: meta.color }} />
              )}
            </div>

            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>

            <div className="p-6">
              {/* Avatar + basic info */}
              <div className="flex items-start gap-5 mb-6">
                {/* Avatar */}
                <div className="shrink-0">
                  {player.avatar ? (
                    <img
                      src={player.avatar}
                      alt={player.nickname}
                      className="w-20 h-20 rounded-xl object-cover border-2 border-white/10"
                      onError={e => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        (e.target as HTMLImageElement).nextElementSibling!.removeAttribute('hidden');
                      }}
                    />
                  ) : null}
                  <div
                    hidden={!!player.avatar}
                    className="w-20 h-20 rounded-xl bg-white/5 border-2 border-white/10 flex items-center justify-center text-white/20"
                  >
                    <span className="text-4xl font-black select-none">?</span>
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-white font-black text-2xl truncate leading-tight">
                    {player.nickname}
                  </h2>
                  {player.name && (
                    <p className="text-white/50 text-sm mt-0.5 truncate">{player.name}</p>
                  )}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                    {player.age != null && player.age > 0 && (
                      <span className="flex items-center gap-1 text-white/40 text-xs">
                        <Hash size={11} />
                        {player.age} лет
                      </span>
                    )}
                    {player.team && (
                      <span className="flex items-center gap-1 text-white/40 text-xs">
                        <Users size={11} />
                        {player.team}
                      </span>
                    )}
                    {player.telegram && (
                      <a
                        href={`https://t.me/${player.telegram}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="flex items-center gap-1 text-sky-400/80 hover:text-sky-400 text-xs transition-colors"
                      >
                        <Send size={11} />
                        @{player.telegram}
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Rating block ── */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-5">
                {/* Big number */}
                <div className={`text-5xl font-black text-center mb-3 ${meta.isGodlike ? 'bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent' : meta.textColor}`}>
                  {rating.toFixed(2)}
                </div>

                {/* Bar */}
                <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden mb-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${barWidth}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
                    className="h-full rounded-full"
                    style={
                      meta.isGodlike
                        ? { background: 'linear-gradient(90deg, #a855f7, #ec4899)' }
                        : { background: meta.color }
                    }
                  />
                </div>

                {/* Label */}
                <p className={`text-center text-sm font-semibold ${meta.isGodlike ? 'bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent' : meta.textColor}`}>
                  {meta.label}
                </p>
              </div>

              {/* ── Stats grid ── */}
              <div className="grid grid-cols-3 gap-2 mb-2">
                <Stat icon={<Swords size={16} />} label="K/D" value={kd} />
                <Stat icon={<Target size={16} />} label="HS%" value={`${hs}%`} />
                {adr != null ? (
                  <Stat icon={<TrendingUp size={16} />} label="ADR" value={adr.toFixed(1)} />
                ) : (
                  <Stat icon={<Shield size={16} />} label="Матчей" value={player.matches} />
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Stat icon={<Swords size={16} />} label="Убийств" value={player.kills} />
                <Stat icon={<User size={16} />} label="Смертей" value={player.deaths} />
                {adr != null ? (
                  <Stat icon={<Shield size={16} />} label="Матчей" value={player.matches} />
                ) : (
                  <Stat icon={<TrendingUp size={16} />} label="ADR" value="—" />
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PlayerProfile;
