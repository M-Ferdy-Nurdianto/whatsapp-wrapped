import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import { CountUp } from './CountUp';
import type { SlideProps } from './SlideProps';

// Slide 1: Intro
export const SlideIntro: React.FC<SlideProps> = ({ stats, isLight }) => {
  const sub = isLight ? 'text-zinc-700' : 'text-paper/75';
  return (
    <div className="h-full flex flex-col justify-between py-10 px-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-xs font-bold uppercase tracking-[0.25em] opacity-75"
      >
        Chat Wrapped
      </motion.p>

      <div className="flex flex-col items-center gap-4">
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.15 }}
          className="flex h-20 w-20 items-center justify-center rounded-3xl bg-signal text-ink"
        >
          <MessageSquareText className="h-10 w-10" aria-hidden="true" />
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-3xl sm:text-4xl font-black leading-tight"
        >
          Kilas Balik
          <br />
          Chat Kamu
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className={`px-4 py-2 rounded-2xl font-bold text-base ${
            isLight ? 'bg-black/10 text-zinc-900' : 'bg-white/10 text-paper'
          }`}
        >
          {stats.chatName}
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className={`text-sm font-medium ${sub}`}
        >
          Periode {stats.periodLabel} · {stats.participantCount} peserta
        </motion.p>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className={`flex items-center justify-center gap-1.5 text-xs ${sub}`}
      >
        Ketuk kanan untuk lanjut
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </motion.p>
    </div>
  );
};

// Slide 2: Total Pesan
export const SlideTotalMessages: React.FC<SlideProps> = ({ stats, isLight }) => {
  const card = isLight ? 'bg-black/5 border-black/10' : 'bg-white/10 border-white/15';
  return (
    <div className="h-full flex flex-col justify-center px-6 gap-6">
      <motion.p
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-sm font-bold uppercase tracking-widest opacity-80"
      >
        Seberapa aktif kalian?
      </motion.p>

      <div>
        <CountUp
          value={stats.totalMessages}
          className="text-6xl sm:text-7xl font-black tracking-tight block"
        />
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl font-bold mt-1 opacity-90"
        >
          pesan terkirim
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-2 gap-3 mt-2"
      >
        <div className={`p-4 rounded-2xl border ${card}`}>
          <p className="text-2xl font-black">
            <CountUp value={stats.totalWords} />
          </p>
          <p className="text-xs opacity-75 mt-1">Total kata diketik</p>
        </div>
        <div className={`p-4 rounded-2xl border ${card}`}>
          <p className="text-2xl font-black">
            <CountUp value={stats.activeDays} />
          </p>
          <p className="text-xs opacity-75 mt-1">Hari aktif ngobrol</p>
        </div>
        <div className={`p-4 rounded-2xl border col-span-2 ${card}`}>
          <p className="text-lg font-extrabold">
            {stats.durationDays.toLocaleString('id-ID')} hari
          </p>
          <p className="text-xs opacity-75 mt-0.5">
            Rentang waktu dari pesan pertama sampai terakhir
          </p>
        </div>
      </motion.div>
    </div>
  );
};

// Slide 3: Hari & Tanggal Paling Ramai
export const SlideBusiestDay: React.FC<SlideProps> = ({ stats, isLight }) => {
  const card = isLight ? 'bg-black/5 border-black/10' : 'bg-white/10 border-white/15';
  return (
    <div className="h-full flex flex-col justify-center px-6 gap-6">
      <motion.p
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm font-bold uppercase tracking-widest opacity-80"
      >
        Hari paling ramai
      </motion.p>

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: 'spring' }}
        className={`p-6 rounded-3xl border ${card}`}
      >
        <p className="text-xs uppercase tracking-wider opacity-75 font-bold">
          Tanggal paling ramai sepanjang periode
        </p>
        <p className="text-3xl sm:text-4xl font-black mt-2">
          {stats.busiestDate.displayDate}
        </p>
        <p className="text-lg font-bold mt-2 opacity-90">
          <CountUp value={stats.busiestDate.count} /> pesan dalam sehari
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className={`p-5 rounded-3xl border ${card}`}
      >
        <p className="text-xs uppercase tracking-wider opacity-75 font-bold">
          Hari favorit mingguan
        </p>
        <p className="text-2xl font-black mt-1">Setiap hari {stats.peakWeekday}</p>
        <p className="text-xs opacity-80 mt-1">
          Hari {stats.peakWeekday} paling banyak dipakai untuk update dan cerita.
        </p>
      </motion.div>
    </div>
  );
};

// Slide 4: Jam Paling Ramai (24h Bar Chart)
export const SlidePeakHour: React.FC<SlideProps> = ({ stats, isLight }) => {
  const maxVal = Math.max(...stats.hourlyCounts, 1);
  const barBg = isLight ? 'bg-zinc-900' : 'bg-paper';
  const peakBg = isLight ? 'bg-emerald-600' : 'bg-signal';

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-5">
      <div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm font-bold uppercase tracking-widest opacity-80"
        >
          Jam rawan chatting
        </motion.p>
        <motion.h3
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="text-3xl font-black mt-1"
        >
          Pukul {String(stats.peakHour).padStart(2, '0')}:00
        </motion.h3>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-sm font-semibold mt-1 opacity-90"
        >
          {stats.peakHourLabel}
        </motion.p>
      </div>

      {/* 24-hour Bar Chart */}
      <div className="h-44 flex items-end gap-1 pt-4" aria-hidden="true">
        {stats.hourlyCounts.map((cnt, hr) => {
          const pct = Math.max(4, Math.round((cnt / maxVal) * 100));
          const isPeak = hr === stats.peakHour;
          return (
            <div key={hr} className="flex-1 flex flex-col items-center h-full justify-end">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${pct}%` }}
                transition={{ duration: 0.6, delay: hr * 0.02 }}
                className={`w-full rounded-t-sm ${isPeak ? peakBg : barBg} ${
                  isPeak ? 'opacity-100' : 'opacity-40'
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] font-bold opacity-70 -mt-3">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
    </div>
  );
};

// Slide 5: Kata Paling Sering (Top 5)
export const SlideTopWords: React.FC<SlideProps> = ({ stats, isLight }) => {
  const top5 = stats.topWords.slice(0, 5);
  const card = isLight ? 'bg-black/5' : 'bg-white/10';

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">
          Kamus besar kalian
        </p>
        <h3 className="text-3xl font-black mt-1">Top 5 kata andalan</h3>
      </div>

      <div className="flex flex-col gap-3">
        {top5.length === 0 ? (
          <p className="text-sm opacity-75">Belum cukup kata untuk dihitung.</p>
        ) : (
          top5.map((item, idx) => (
            <motion.div
              key={item.word}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + idx * 0.1 }}
              className={`flex items-center justify-between px-4 py-3.5 rounded-2xl ${card}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl font-black opacity-60 w-6">#{idx + 1}</span>
                <span className="text-lg font-extrabold">{item.word}</span>
              </div>
              <span className="text-sm font-bold opacity-85">
                {item.count.toLocaleString('id-ID')}x
              </span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
