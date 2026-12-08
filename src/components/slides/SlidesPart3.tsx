import React from 'react';
import { motion } from 'framer-motion';
import { Share2 } from 'lucide-react';
import { CountUp } from './CountUp';
import type { SlideProps } from './SlideProps';

// Slide 10: Streak Terpanjang & Jeda Diam
export const SlideStreak: React.FC<SlideProps> = ({ stats, isLight }) => {
  const card = isLight ? 'bg-black/5' : 'bg-white/15';
  return (
    <div className="h-full flex flex-col justify-center px-6 gap-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">
          Konsistensi Tanpa Putus
        </p>
        <div className="mt-2">
          <CountUp
            value={stats.longestStreak.days}
            className="text-6xl sm:text-7xl font-black tracking-tight"
          />
          <span className="text-2xl font-black ml-2">Hari</span>
        </div>
        <p className="text-sm font-semibold opacity-85 mt-1">
          Streak chat harian terpanjang ({stats.longestStreak.startDate} – {stats.longestStreak.endDate})
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={`p-5 rounded-3xl ${card}`}
      >
        <p className="text-xs uppercase font-bold opacity-75">Jeda Diam Terpanjang</p>
        <p className="text-2xl font-black mt-1">
          {stats.longestSilence.durationHours >= 24
            ? `${Math.round(stats.longestSilence.durationHours / 24)} hari`
            : `${stats.longestSilence.durationHours} jam`}
        </p>
        <p className="text-xs opacity-75 mt-1">
          {stats.longestSilence.fromDate} → {stats.longestSilence.toDate}
        </p>
      </motion.div>
    </div>
  );
};

// Slide 11: Mulai Obrolan, Waktu Balas & Pesan Terpanjang
export const SlideReplyAndStarter: React.FC<SlideProps> = ({ stats, isLight }) => {
  const card = isLight ? 'bg-black/5' : 'bg-white/15';
  const topStarter = stats.conversationStarters[0];

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-4">
      <p className="text-sm font-bold uppercase tracking-widest opacity-80">
        Dinamika Obrolan
      </p>

      {topStarter && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className={`p-4 rounded-2xl ${card}`}
        >
          <p className="text-xs font-bold opacity-75 uppercase">Paling Sering Mulai Chat (&gt;6 jam jeda)</p>
          <p className="text-xl font-black mt-1">{topStarter.sender}</p>
          <p className="text-xs opacity-80">{topStarter.count}x buka obrolan</p>
        </motion.div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {stats.fastestResponder && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className={`p-4 rounded-2xl ${card}`}
          >
            <p className="text-xs font-bold opacity-75">Fast Responder</p>
            <p className="text-base font-black mt-1 truncate">{stats.fastestResponder.sender}</p>
            <p className="text-xs opacity-80">{stats.fastestResponder.avgMinutes} mnt</p>
          </motion.div>
        )}
        {stats.slowestResponder && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className={`p-4 rounded-2xl ${card}`}
          >
            <p className="text-xs font-bold opacity-75">Slow Respon</p>
            <p className="text-base font-black mt-1 truncate">{stats.slowestResponder.sender}</p>
            <p className="text-xs opacity-80">{stats.slowestResponder.avgMinutes} mnt</p>
          </motion.div>
        )}
      </div>

      {stats.longestMessage && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className={`p-4 rounded-2xl ${card}`}
        >
          <p className="text-xs font-bold opacity-75">
            Pesan Terpanjang ({stats.longestMessage.wordCount} kata) dari{' '}
            {stats.longestMessage.sender}
          </p>
          <p className="text-xs italic opacity-85 mt-1.5 line-clamp-3">
            "{stats.longestMessage.preview}"
          </p>
        </motion.div>
      )}
    </div>
  );
};

// Slide 12: Awards Lucu
export const SlideAwards: React.FC<SlideProps> = ({ stats, isLight, visibleMedia }) => {
  const card = isLight ? 'bg-black/5' : 'bg-white/15';
  const shown = stats.awards
    .filter((aw) => {
      if (aw.id === 'sticker') return visibleMedia.includes('sticker');
      if (aw.id === 'vn') return visibleMedia.includes('voice_note');
      return true;
    })
    .slice(0, 5);

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-3.5">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">
          Penghargaan Khusus
        </p>
        <h3 className="text-2xl font-black mt-0.5">Chat Awards</h3>
      </div>

      <div className="flex flex-col gap-2.5">
        {shown.map((aw, idx) => (
          <motion.div
            key={aw.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + idx * 0.08 }}
            className={`p-3 rounded-2xl flex items-center gap-3 ${card}`}
          >
            <span className="text-3xl shrink-0">{aw.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase opacity-80 truncate">{aw.title}</p>
                <span className="text-[11px] font-bold opacity-75 shrink-0">{aw.statLabel}</span>
              </div>
              <p className="text-base font-black truncate">{aw.winner}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Slide 13: Penutup & Ringkasan
export const SlideSummary: React.FC<SlideProps> = ({ stats, isLight, onShare }) => {
  const card = isLight ? 'bg-black/5' : 'bg-white/15';
  const btn = isLight
    ? 'bg-zinc-900 text-white hover:bg-zinc-800'
    : 'bg-white text-zinc-950 hover:bg-zinc-100';

  return (
    <div className="h-full flex flex-col justify-between py-9 px-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-75">
          Chat Wrapped • {stats.periodLabel}
        </p>
        <h3 className="text-3xl font-black mt-1 truncate">{stats.chatName}</h3>
      </div>

      <div className="grid grid-cols-2 gap-3 my-auto">
        <div className={`p-4 rounded-2xl ${card}`}>
          <p className="text-xs opacity-75 font-bold">Total Pesan</p>
          <p className="text-2xl font-black mt-0.5">{stats.totalMessages.toLocaleString('id-ID')}</p>
        </div>
        <div className={`p-4 rounded-2xl ${card}`}>
          <p className="text-xs opacity-75 font-bold">Streak Terpanjang</p>
          <p className="text-2xl font-black mt-0.5">{stats.longestStreak.days} hari</p>
        </div>
        <div className={`p-4 rounded-2xl ${card}`}>
          <p className="text-xs opacity-75 font-bold">Top Pengirim</p>
          <p className="text-lg font-black mt-0.5 truncate">{stats.leaderboard[0]?.sender || '-'}</p>
        </div>
        <div className={`p-4 rounded-2xl ${card}`}>
          <p className="text-xs opacity-75 font-bold">Emoji Juara</p>
          <p className="text-2xl font-black mt-0.5">{stats.topEmojis[0]?.emoji || '-'}</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        {onShare && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare();
            }}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${btn}`}
          >
            <Share2 className="w-4 h-4" />
            Bagikan Ringkasan
          </button>
        )}
        <p className="text-[11px] opacity-65">Dibuat 100% di browser • Chat Wrapped</p>
      </div>
    </div>
  );
};
