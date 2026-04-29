import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Target, Swords, Users, TrendingUp, BookOpen } from 'lucide-react';
import { Player, SiteSettings } from '../types';
import { getPlayers, calcRating, calcAvgHs, getSettings } from '../utils/storage';
import AnimatedSection from '../components/AnimatedSection';
import PlayerProfile from '../components/PlayerProfile';

const medalColor = (rank: number) => {
  if (rank === 1) return 'text-yellow-400';
  if (rank === 2) return 'text-gray-300';
  if (rank === 3) return 'text-amber-600';
  return 'text-white/40';
};

const rankBg = (rank: number) => {
  if (rank === 1) return 'bg-yellow-400/10 border-yellow-400/30';
  if (rank === 2) return 'bg-gray-300/10 border-gray-300/20';
  if (rank === 3) return 'bg-amber-600/10 border-amber-600/30';
  return 'bg-white/5 border-white/10';
};

const Stats: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlayer, setSelectedPlayer] = useState<(Player & { _rating: number }) | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  useEffect(() => {
    getPlayers()
      .then(data => {
        const sorted = [...data]
          .map(p => ({ ...p, _rating: calcRating(p) }))
          .sort((a, b) => b._rating - a._rating)
          .slice(0, 30);
        setPlayers(sorted as any);
      })
      .finally(() => setLoading(false));
  }, []);

  const top3 = players.slice(0, 3);
  const rest  = players.slice(3);

  return (
    <div className="min-h-screen bg-black pt-24 pb-16">
      {/* Header */}
      <section className="relative overflow-hidden py-16">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-black to-black" />
          <motion.div
            animate={{ scale: [1,1.2,1], opacity: [0.1,0.2,0.1] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-white/10 rounded-full blur-[100px]"
          />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/10 rounded-full border border-white/20 mb-6">
              <Trophy size={16} className="text-yellow-400" />
              <span className="text-white/80 text-sm font-medium">Топ игроков</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4 tracking-tight">
              Рейтинг игроков
            </h1>
            <p className="text-white/50 text-lg max-w-xl mx-auto">
              Лучшие 30 игроков платформы по рейтингу
            </p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4">

        {loading && (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        )}

        {!loading && players.length === 0 && (
          <div className="text-center py-20 text-white/40">
            <Trophy size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-xl">Пока нет игроков в рейтинге</p>
          </div>
        )}

        {/* Top 3 podium */}
        {!loading && top3.length > 0 && (
          <AnimatedSection>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
              {[top3[1], top3[0], top3[2]].filter(Boolean).map((p: any, i) => {
                const realRank = p === top3[0] ? 1 : p === top3[1] ? 2 : 3;
                const order = realRank === 1 ? 'sm:order-2' : realRank === 2 ? 'sm:order-1' : 'sm:order-3';
                const height = realRank === 1 ? 'py-8' : 'py-6';
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setSelectedPlayer(p)}
                    className={`${order} ${height} px-6 rounded-2xl border ${rankBg(realRank)} text-center flex flex-col items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] transition-transform`}
                  >
                    <span className={`text-4xl font-black ${medalColor(realRank)}`}>#{realRank}</span>
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white font-bold text-xl">
                      {p.nickname.charAt(0).toUpperCase()}
                    </div>
                    <p className="text-white font-bold text-lg">{p.nickname}</p>
                    <p className={`text-2xl font-black ${medalColor(realRank)}`}>{p._rating.toFixed(2)}</p>
                    <p className="text-white/40 text-sm">рейтинг</p>
                    <div className="flex gap-4 mt-1 text-xs text-white/50">
                      <span>KD {(p.kills / Math.max(p.deaths, 1)).toFixed(2)}</span>
                      <span>HS {calcAvgHs(p)}%</span>
                      <span>{p.matches} матчей</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatedSection>
        )}

        {/* Full table */}
        {!loading && players.length > 0 && (
          <AnimatedSection>
            <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-4 px-6 text-white/50 text-sm font-medium w-12">#</th>
                      <th className="text-left py-4 px-4 text-white/50 text-sm font-medium">
                        <div className="flex items-center gap-2"><Users size={14} />Ник</div>
                      </th>
                      <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">
                        <div className="flex items-center justify-center gap-2"><TrendingUp size={14} />Рейтинг</div>
                      </th>
                      <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">
                        <div className="flex items-center justify-center gap-2"><Swords size={14} />K/D</div>
                      </th>
                      <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">
                        <div className="flex items-center justify-center gap-2"><Target size={14} />HS%</div>
                      </th>
                      <th className="text-center py-4 px-4 text-white/50 text-sm font-medium hidden sm:table-cell">Убийства</th>
                      <th className="text-center py-4 px-4 text-white/50 text-sm font-medium hidden sm:table-cell">Смерти</th>
                      <th className="text-center py-4 px-4 text-white/50 text-sm font-medium hidden md:table-cell">Ассисты</th>
                      <th className="text-center py-4 px-6 text-white/50 text-sm font-medium">Матчей</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((p: any, idx) => {
                      const rank = idx + 1;
                      const kd = (p.kills / Math.max(p.deaths, 1)).toFixed(2);
                      const hs = calcAvgHs(p);
                      return (
                        <motion.tr
                          key={p.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.02 }}
                          onClick={() => setSelectedPlayer(p as any)}
                          className={`border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${rank <= 3 ? 'bg-white/[0.02]' : ''}`}
                        >
                          <td className="py-4 px-6">
                            <span className={`font-bold text-sm ${medalColor(rank)}`}>{rank}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                {p.nickname.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-white font-medium">{p.nickname}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className={`font-bold ${rank <= 3 ? medalColor(rank) : 'text-white'}`}>{p._rating.toFixed(2)}</span>
                          </td>
                          <td className="py-4 px-4 text-center text-white/70">{kd}</td>
                          <td className="py-4 px-4 text-center text-white/70">{hs}%</td>
                          <td className="py-4 px-4 text-center text-white/70 hidden sm:table-cell">{p.kills}</td>
                          <td className="py-4 px-4 text-center text-white/70 hidden sm:table-cell">{p.deaths}</td>
                          <td className="py-4 px-4 text-center text-white/70 hidden md:table-cell">{p.assists}</td>
                          <td className="py-4 px-6 text-center text-white/70">{p.matches}</td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </AnimatedSection>
        )}
      </div>

      {/* Rules button */}
      {settings?.rulesText && settings?.rulesUrl &&
        (settings.rulesUrl.startsWith('https://') || settings.rulesUrl.startsWith('http://')) && (
        <div className="max-w-6xl mx-auto px-4 mt-8 flex justify-center">
          <motion.a
            href={settings.rulesUrl}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="inline-flex items-center gap-3 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 rounded-2xl text-white/70 hover:text-white transition-all group"
          >
            <BookOpen size={16} className="text-white/40 group-hover:text-white/70 transition-colors" />
            <span className="text-sm font-medium">{settings.rulesText}</span>
          </motion.a>
        </div>
      )}

      <PlayerProfile player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />
    </div>
  );
};

export default Stats;
