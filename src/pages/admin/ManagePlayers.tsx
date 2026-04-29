import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, X, Search, Edit2, AlertCircle } from 'lucide-react';
import { Player } from '../../types';
import { getPlayers, savePlayer, deletePlayer, calcRating, calcAvgHs, calcAvgAdr, generateId } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const EMPTY = {
  nickname: '', name: '', age: '', team: '', telegram: '', avatar: '',
  kills: 0, deaths: 0, assists: 0,
  hsEntries: [] as number[],
  adrEntries: [] as number[],
  matches: 0,
};

const ManagePlayers: React.FC = () => {
  const { isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();

  const [players, setPlayers]         = useState<Player[]>([]);
  const [search, setSearch]           = useState('');
  const [showForm, setShowForm]       = useState(false);
  const [editing, setEditing]         = useState<Player | null>(null);
  const [form, setForm]               = useState({ ...EMPTY });
  const [newHsInput, setNewHsInput]   = useState('');
  const [newAdrInput, setNewAdrInput] = useState('');
  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAdmin) navigate('/admin/login');
  }, [isAdmin, isLoading, navigate]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const data = await getPlayers();
      setPlayers([...data].sort((a, b) => calcRating(b) - calcRating(a)));
    } catch (e) { console.error('Ошибка загрузки:', e); }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY, hsEntries: [], adrEntries: [] });
    setNewHsInput(''); setNewAdrInput(''); setError(null); setShowForm(true);
  };

  const openEdit = (p: Player) => {
    setEditing(p);
    setForm({
      nickname: p.nickname, name: p.name ?? '',
      age: p.age != null ? String(p.age) : '',
      team: p.team ?? '', telegram: p.telegram ?? '', avatar: p.avatar ?? '',
      kills: p.kills, deaths: p.deaths, assists: p.assists,
      hsEntries: p.hsEntries ?? [],
      adrEntries: p.adrEntries ?? [],
      matches: p.matches,
    });
    setNewHsInput(''); setNewAdrInput(''); setError(null); setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false); setEditing(null);
    setForm({ ...EMPTY, hsEntries: [], adrEntries: [] });
    setNewHsInput(''); setNewAdrInput(''); setError(null);
  };

  const num = (v: any) => Math.max(0, Number(v) || 0);

  // HS%
  const addHsEntry = () => {
    const raw = Number(newHsInput);
    if (newHsInput === '' || isNaN(raw)) return;
    const val = Math.min(Math.max(Math.round(raw * 10) / 10, 0), 100);
    setForm(f => ({ ...f, hsEntries: [...f.hsEntries, val] }));
    setNewHsInput('');
  };
  const removeHsEntry = (idx: number) =>
    setForm(f => ({ ...f, hsEntries: f.hsEntries.filter((_, i) => i !== idx) }));
  const avgHs = form.hsEntries.length > 0
    ? Math.round(form.hsEntries.reduce((a, b) => a + b, 0) / form.hsEntries.length * 10) / 10 : 0;

  // ADR
  const addAdrEntry = () => {
    const raw = Number(newAdrInput);
    if (newAdrInput === '' || isNaN(raw)) return;
    const val = Math.max(Math.round(raw * 10) / 10, 0);
    setForm(f => ({ ...f, adrEntries: [...f.adrEntries, val] }));
    setNewAdrInput('');
  };
  const removeAdrEntry = (idx: number) =>
    setForm(f => ({ ...f, adrEntries: f.adrEntries.filter((_, i) => i !== idx) }));
  const avgAdr = form.adrEntries.length > 0
    ? Math.round(form.adrEntries.reduce((a, b) => a + b, 0) / form.adrEntries.length * 10) / 10 : null;

  const handleSave = async () => {
    if (!form.nickname.trim()) return;
    setSaving(true); setError(null);
    try {
      const player: Player = {
        id: editing?.id ?? generateId(),
        nickname: form.nickname.trim(),
        name: form.name?.trim() || undefined,
        age: form.age ? Number(form.age) : undefined,
        team: form.team?.trim() || undefined,
        telegram: form.telegram?.trim() || undefined,
        avatar: form.avatar?.trim() || undefined,
        adrEntries: form.adrEntries,
        kills: num(form.kills), deaths: num(form.deaths), assists: num(form.assists),
        headshots: 0,
        hsEntries: form.hsEntries,
        matches: num(form.matches),
        createdAt: editing?.createdAt ?? new Date().toISOString(),
      };
      await savePlayer(player);
      await load();
      closeForm();
    } catch (e: any) {
      setError(e?.message ?? 'Ошибка сохранения. Попробуйте ещё раз.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    try { await deletePlayer(id); await load(); } catch (e) { console.error(e); }
    setDeleteId(null);
  };

  const filtered = players.filter(p =>
    p.nickname.toLowerCase().includes(search.toLowerCase())
  );

  const liveRating = calcRating({
    kills: num(form.kills), deaths: num(form.deaths),
    adrEntries: form.adrEntries,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Игроки</h1>
          <p className="text-white/50">Управление рейтингом игроков</p>
        </div>
        <button onClick={openNew}
          className="flex items-center space-x-2 px-4 py-2 bg-white text-black font-semibold rounded-xl hover:bg-gray-100 transition-colors">
          <Plus size={18} /><span>Добавить игрока</span>
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">
                  {editing ? 'Редактировать игрока' : 'Новый игрок'}
                </h2>
                <button onClick={closeForm} className="text-white/40 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              {error && (
                <div className="flex items-start gap-3 mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {/* Nickname */}
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-white/60 text-sm mb-2">Ник игрока *</label>
                  <input type="text" value={form.nickname} autoFocus
                    onChange={e => setForm(f => ({ ...f, nickname: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleSave()}
                    placeholder="NickName"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Имя (необязательно)</label>
                  <input type="text" value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Имя Фамилия"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                </div>

                {/* Age */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Возраст</label>
                  <input type="number" min="0" max="99" value={form.age}
                    onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                    placeholder="—"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                </div>

                {/* Team */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Команда</label>
                  <input type="text" value={form.team}
                    onChange={e => setForm(f => ({ ...f, team: e.target.value }))}
                    placeholder="Team Name"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                </div>

                {/* Avatar */}
                <div className="sm:col-span-2">
                  <label className="block text-white/60 text-sm mb-2">Аватар (URL изображения)</label>
                  <input type="text" value={form.avatar}
                    onChange={e => setForm(f => ({ ...f, avatar: e.target.value }))}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                </div>

                {/* Telegram */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Telegram (username)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 select-none">@</span>
                    <input type="text" value={form.telegram}
                      onChange={e => setForm(f => ({ ...f, telegram: e.target.value.replace(/^@/, '') }))}
                      placeholder="username"
                      className="w-full pl-8 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                  </div>
                </div>

                {/* Stats */}
                {([
                  { key: 'matches', label: 'Сыграно матчей' },
                  { key: 'kills',   label: 'Убийства (kills)' },
                  { key: 'deaths',  label: 'Смерти (deaths)' },
                  { key: 'assists', label: 'Ассисты' },
                ] as { key: keyof typeof form; label: string }[]).map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-white/60 text-sm mb-2">{label}</label>
                    <input type="number" min="0" value={(form as any)[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: num(e.target.value) }))}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-white/40" />
                  </div>
                ))}

                {/* HS% sessions */}
                <div className="sm:col-span-2">
                  <label className="block text-white/60 text-sm mb-2">
                    Хедшоты % за сессию
                    {form.hsEntries.length > 0 && (
                      <span className="ml-2 text-white/40">
                        — среднее: <span className="text-white font-semibold">{avgHs}%</span>
                        <span className="text-white/30 ml-1">({form.hsEntries.length} сессий)</span>
                      </span>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <input type="number" min="0" max="100" value={newHsInput}
                      onChange={e => setNewHsInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addHsEntry()}
                      placeholder="0 — 100"
                      className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                    <button type="button" onClick={addHsEntry}
                      className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors font-medium whitespace-nowrap">
                      + Добавить
                    </button>
                  </div>
                  {form.hsEntries.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {form.hsEntries.map((hs, idx) => (
                        <span key={idx} className="flex items-center gap-1 px-3 py-1 bg-white/10 rounded-full text-sm text-white">
                          #{idx + 1}: {hs}%
                          <button type="button" onClick={() => removeHsEntry(idx)}
                            className="ml-1 text-white/40 hover:text-red-400 transition-colors"><X size={12} /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* ADR sessions */}
                <div className="sm:col-span-2">
                  <label className="block text-white/60 text-sm mb-2">
                    ADR за сессию
                    {form.adrEntries.length > 0 && (
                      <span className="ml-2 text-white/40">
                        — среднее: <span className="text-white font-semibold">{avgAdr}</span>
                        <span className="text-white/30 ml-1">({form.adrEntries.length} сессий)</span>
                      </span>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <input type="number" min="0" step="0.1" value={newAdrInput}
                      onChange={e => setNewAdrInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addAdrEntry()}
                      placeholder="напр. 87.5"
                      className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                    <button type="button" onClick={addAdrEntry}
                      className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors font-medium whitespace-nowrap">
                      + Добавить
                    </button>
                  </div>
                  {form.adrEntries.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {form.adrEntries.map((adr, idx) => (
                        <span key={idx} className="flex items-center gap-1 px-3 py-1 bg-white/10 rounded-full text-sm text-white">
                          #{idx + 1}: {adr}
                          <button type="button" onClick={() => removeAdrEntry(idx)}
                            className="ml-1 text-white/40 hover:text-red-400 transition-colors"><X size={12} /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live rating */}
                <div className="bg-white/5 rounded-xl border border-white/10 p-4 flex flex-col items-center justify-center gap-1">
                  <p className="text-white/40 text-sm">Рейтинг</p>
                  <p className="text-white text-3xl font-black">{liveRating.toFixed(2)}</p>
                  <p className="text-white/30 text-xs">считается автоматически</p>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-6">
                <button onClick={handleSave} disabled={saving || !form.nickname.trim()}
                  className="flex items-center space-x-2 px-6 py-2.5 bg-white text-black font-semibold rounded-xl hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  <Save size={16} />
                  <span>{saving ? 'Сохранение...' : 'Сохранить'}</span>
                </button>
                <button onClick={closeForm}
                  className="px-6 py-2.5 border border-white/20 text-white/70 rounded-xl hover:bg-white/5 transition-colors">
                  Отмена
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
        <input type="text" placeholder="Поиск игроков..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/30" />
      </div>

      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-6 text-white/50 text-sm font-medium w-12">#</th>
                <th className="text-left py-4 px-4 text-white/50 text-sm font-medium">Ник</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">Рейтинг</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">Матчей</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">Убийства</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">Смерти</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">Ассисты</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">HS%</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">ADR</th>
                <th className="text-center py-4 px-4 text-white/50 text-sm font-medium">K/D</th>
                <th className="text-right py-4 px-6 text-white/50 text-sm font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-white/30">
                    {search ? 'Игроки не найдены' : 'Нет игроков. Нажмите «Добавить игрока»!'}
                  </td>
                </tr>
              )}
              {filtered.map((p, idx) => {
                const rating = calcRating(p);
                const hs = calcAvgHs(p);
                const adr = calcAvgAdr(p);
                const kd = (p.kills / Math.max(p.deaths, 1)).toFixed(2);
                const hsCount = p.hsEntries?.length ?? 0;
                const adrCount = p.adrEntries?.length ?? 0;
                return (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-6 text-white/40 text-sm">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {p.nickname.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white font-medium">{p.nickname}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-white">{rating.toFixed(2)}</td>
                    <td className="py-3 px-4 text-center text-white/60">{p.matches}</td>
                    <td className="py-3 px-4 text-center text-white/60">{p.kills}</td>
                    <td className="py-3 px-4 text-center text-white/60">{p.deaths}</td>
                    <td className="py-3 px-4 text-center text-white/60">{p.assists}</td>
                    <td className="py-3 px-4 text-center text-white/60">
                      {hs}%{hsCount > 0 && <span className="text-white/30 text-xs ml-1">({hsCount})</span>}
                    </td>
                    <td className="py-3 px-4 text-center text-white/60">
                      {adr != null ? adr : '—'}{adrCount > 0 && <span className="text-white/30 text-xs ml-1">({adrCount})</span>}
                    </td>
                    <td className="py-3 px-4 text-center text-white/60">{kd}</td>
                    <td className="py-3 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(p)}
                          className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => setDeleteId(p.id)}
                          className="p-2 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {deleteId && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 border border-white/10 rounded-2xl p-6 max-w-sm w-full">
              <h3 className="text-white font-bold text-lg mb-2">Удалить игрока?</h3>
              <p className="text-white/50 mb-6">Это действие нельзя отменить.</p>
              <div className="flex gap-3">
                <button onClick={() => handleDelete(deleteId)}
                  className="flex-1 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-colors">
                  Удалить
                </button>
                <button onClick={() => setDeleteId(null)}
                  className="flex-1 py-2.5 border border-white/20 text-white rounded-xl hover:bg-white/5 transition-colors">
                  Отмена
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManagePlayers;
