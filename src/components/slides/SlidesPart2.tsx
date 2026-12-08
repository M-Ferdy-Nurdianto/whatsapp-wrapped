import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  FileText,
  Film,
  Image as ImageIcon,
  Mic,
  Phone,
  Play,
  Sticker,
  type LucideIcon,
  Video,
  X,
} from 'lucide-react';
import { CountUp } from './CountUp';
import type { SlideProps } from './SlideProps';
import type { MediaType } from '../../lib/parser/types';

// Slide 6: Emoji Paling Sering + Tawa
export const SlideEmojis: React.FC<SlideProps> = ({ stats, isLight }) => {
  const card = isLight ? 'bg-black/5' : 'bg-white/15';
  const topEmoji = stats.topEmojis[0];

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">
          Ekspresi favorit
        </p>
        <h3 className="text-3xl font-black mt-1">
          <CountUp value={stats.totalEmojis} /> emoji
        </h3>
      </div>

      {topEmoji && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, delay: 0.15 }}
          className={`p-5 rounded-3xl flex items-center gap-4 ${card}`}
        >
          <span className="text-5xl" aria-hidden="true">
            {topEmoji.emoji}
          </span>
          <div>
            <p className="text-xs uppercase font-bold opacity-75">Peringkat satu</p>
            <p className="text-xl font-black">
              {topEmoji.count.toLocaleString('id-ID')} kali dipakai
            </p>
          </div>
        </motion.div>
      )}

      <div className="flex flex-wrap gap-2">
        {stats.topEmojis.slice(1, 7).map((em, idx) => (
          <motion.div
            key={em.emoji}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.25 + idx * 0.06 }}
            className={`px-3.5 py-2 rounded-2xl flex items-center gap-2 ${card}`}
          >
            <span className="text-2xl" aria-hidden="true">
              {em.emoji}
            </span>
            <span className="text-xs font-bold opacity-85">{em.count}</span>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className={`p-4 rounded-2xl ${card}`}
      >
        <p className="text-xs font-bold opacity-75 uppercase">
          Indeks kebahagiaan (wkwk / haha)
        </p>
        <p className="text-lg font-black mt-0.5">
          {stats.laughterTotal.toLocaleString('id-ID')} kali ketawa bareng
        </p>
      </motion.div>
    </div>
  );
};

// Slide 7: Leaderboard Pengirim Pesan
export const SlideLeaderboard: React.FC<SlideProps> = ({ stats, isLight }) => {
  const topList = stats.leaderboard.slice(0, 6);
  const barBg = isLight ? 'bg-zinc-900' : 'bg-white';
  const card = isLight ? 'bg-black/5' : 'bg-white/10';

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">
          Siapa paling aktif
        </p>
        <h3 className="text-3xl font-black mt-1">
          {stats.isGroup ? 'Top anggota grup' : 'Duel chat'}
        </h3>
      </div>

      <div className="flex flex-col gap-2.5">
        {topList.map((item, idx) => (
          <motion.div
            key={item.sender}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + idx * 0.08 }}
            className={`p-3 rounded-2xl ${card}`}
          >
            <div className="flex justify-between items-center text-sm font-bold mb-1.5">
              <span className="flex min-w-0 items-center gap-1.5 pr-2">
                {idx === 0 && (
                  <Crown
                    className="h-3.5 w-3.5 shrink-0 text-amber"
                    aria-label="Peringkat satu"
                  />
                )}
                <span className="truncate">
                  {idx + 1}. {item.sender}
                </span>
              </span>
              <span className="shrink-0 text-xs opacity-85">
                {item.count.toLocaleString('id-ID')} ({item.percentage}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/20 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(5, item.percentage)}%` }}
                transition={{ duration: 0.7, delay: 0.2 + idx * 0.08 }}
                className={`h-full rounded-full ${barBg}`}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Slide 8: Statistik Media
export const SlideMediaStats: React.FC<SlideProps> = ({ stats, isLight, visibleMedia }) => {
  const card = isLight ? 'bg-black/5' : 'bg-white/15';
  const allItems: Array<{
    label: string;
    Icon: LucideIcon;
    type: MediaType;
    stat: typeof stats.mediaStats.image;
  }> = [
    { label: 'Foto', Icon: ImageIcon, type: 'image', stat: stats.mediaStats.image },
    { label: 'Video', Icon: Video, type: 'video', stat: stats.mediaStats.video },
    { label: 'Stiker', Icon: Sticker, type: 'sticker', stat: stats.mediaStats.sticker },
    { label: 'Voice note', Icon: Mic, type: 'voice_note', stat: stats.mediaStats.voice_note },
    { label: 'Dokumen', Icon: FileText, type: 'document', stat: stats.mediaStats.document },
    { label: 'GIF', Icon: Film, type: 'gif', stat: stats.mediaStats.gif },
  ];
  const enabledItems = allItems.filter((item) => visibleMedia.includes(item.type));
  const items = enabledItems.filter((item) => item.stat.total > 0);

  const shownTotal = items.reduce((sum, item) => sum + item.stat.total, 0);

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">
          Banjir media
        </p>
        <h3 className="text-3xl font-black mt-1">
          <CountUp value={shownTotal} /> file terkirim
        </h3>
      </div>

      {items.length === 0 ? (
        <div className={`p-6 rounded-3xl text-center ${card}`}>
          <p className="text-sm font-bold">
            {enabledItems.length === 0
              ? 'Detail media dimatikan'
              : 'Tidak ada media di periode ini'}
          </p>
          <p className="text-xs opacity-75 mt-1">
            {enabledItems.length === 0
              ? 'Aktifkan foto, video, atau stiker lewat tombol "Atur isi" untuk menampilkan statistik media di sini.'
              : 'Coba pilih periode lain atau export ulang chat dengan opsi "Sertakan media".'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {items.map((it, idx) => (
            <motion.div
              key={it.label}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 + idx * 0.1 }}
              className={`p-4 rounded-2xl ${card}`}
            >
              <it.Icon className="mb-1 h-5 w-5 opacity-80" aria-hidden={true} />
              <p className="text-2xl font-black">
                {it.stat.total.toLocaleString('id-ID')}
              </p>
              <p className="text-xs font-bold opacity-80">{it.label}</p>
              {it.stat.topSender && (
                <p className="text-[11px] opacity-70 mt-1 truncate">
                  Top: {it.stat.topSender}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {stats.missedCalls.total > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className={`flex items-center gap-2 p-3.5 rounded-2xl text-xs font-bold ${card}`}
        >
          <Phone className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden={true} />
          <span>
            {stats.missedCalls.total} panggilan tak terjawab ({stats.missedCalls.voice}{' '}
            suara, {stats.missedCalls.video} video)
          </span>
        </motion.div>
      )}
    </div>
  );
};

// Slide 9: Collage Foto/Video dari ZIP
export const SlideMediaCollage: React.FC<SlideProps> = ({ stats, mediaUrls, isLight }) => {
  const highlighted = stats.highlightMediaFilenames.filter((f) => mediaUrls[f]);
  const availableMedia = highlighted.length > 0 ? highlighted : Object.keys(mediaUrls);
  const [activeMedia, setActiveMedia] = useState<string | null>(null);
  const card = isLight ? 'bg-black/5' : 'bg-white/15';

  return (
    <div className="h-full flex flex-col justify-center px-6 gap-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest opacity-80">
          Galeri kenangan
        </p>
        <h3 className="text-2xl font-black mt-1">Momen dari chat kalian</h3>
      </div>

      {availableMedia.length === 0 ? (
        <div className={`p-6 rounded-3xl text-center ${card}`}>
          <ImageIcon className="mx-auto mb-3 h-8 w-8 opacity-60" aria-hidden={true} />
          <p className="text-sm font-bold">Tidak ada media foto/video di file ini</p>
          <p className="text-xs opacity-75 mt-1">
            Export chat WhatsApp dengan opsi "Sertakan media" (.zip) untuk melihat
            galeri kenangan di sini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {availableMedia.slice(0, 9).map((fname, idx) => {
            const isVideo = /\.(mp4|mov|3gp|mkv|webm)$/i.test(fname);
            return (
              <motion.button
                key={fname}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMedia(fname);
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + idx * 0.06 }}
                aria-label={`Lihat media ${idx + 1}`}
                className="aspect-square rounded-xl overflow-hidden bg-black/30 relative group focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {isVideo ? (
                  <>
                    <video
                      src={mediaUrls[fname]}
                      width={300}
                      height={300}
                      className="w-full h-full object-cover"
                      muted
                      playsInline
                      autoPlay
                      loop
                    />
                    <span className="absolute bottom-1.5 right-1.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-black/70 text-white">
                      <Play className="w-3 h-3 fill-current" aria-hidden={true} />
                    </span>
                  </>
                ) : (
                  <img
                    src={mediaUrls[fname]}
                    alt={`Media ${idx + 1} dari chat`}
                    width={300}
                    height={300}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {activeMedia && mediaUrls[activeMedia] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={(e) => {
            e.stopPropagation();
            setActiveMedia(null);
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveMedia(null);
            }}
            aria-label="Tutup pratinjau media"
            className="absolute top-4 right-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden={true} />
          </button>
          <div
            className="max-w-lg w-full max-h-[80vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/\.(mp4|mov|3gp|mkv|webm)$/i.test(activeMedia) ? (
              <video
                src={mediaUrls[activeMedia]}
                controls
                autoPlay
                playsInline
                className="max-h-[80vh] w-auto rounded-2xl shadow-2xl"
              />
            ) : (
              <img
                src={mediaUrls[activeMedia]}
                alt="Pratinjau media chat"
                className="max-h-[80vh] w-auto rounded-2xl object-contain shadow-2xl"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
