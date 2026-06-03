import React, { useEffect, useState, useCallback } from 'react';
import { tracks, setTrack, toggleAudio, isAudioPlaying } from '../lib/audio';

interface MusicPlayerProps {
  onTrackChanged?: (trackIndex: number) => void;
}

export function MusicPlayer({ onTrackChanged }: MusicPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handlePlayPause = useCallback(() => {
    const isNowPlaying = toggleAudio();
    setIsPlaying(isNowPlaying);
  }, []);

  const changeTrack = useCallback((delta: number) => {
    let newIndex = currentIndex + delta;
    if (newIndex < 0) newIndex = tracks.length - 1;
    if (newIndex >= tracks.length) newIndex = 0;
    
    setCurrentIndex(newIndex);
    setTrack(tracks[newIndex].id);
    onTrackChanged?.(newIndex);
    
    // Auto play if already playing or when jumping track
    // If you want it to jump track without playing unless already playing, keep this logic tight.
  }, [currentIndex, onTrackChanged]);

  const currentTrack = tracks[currentIndex];

  if (!mounted) return null;

  return (
    <footer className="h-28 border-t-4 border-cyan-400 bg-black px-4 md:px-10 flex items-center justify-between shrink-0 z-20 relative scanline">
      {/* Track Info */}
      <div className="w-48 lg:w-72 flex items-center gap-4">
        <div className={`w-16 h-16 bg-fuchsia-500/20 border-2 border-fuchsia-500 flex items-center justify-center overflow-hidden shrink-0 ${isPlaying ? 'glitch-1' : ''}`}>
          <div className={`w-full h-full bg-cyan-400 transition-transform duration-[3s] ${isPlaying ? 'scale-[2.0] rotate-45' : 'scale-100'}`}></div>
        </div>
        <div className="min-w-0 hidden sm:block">
          <h4 className="text-xl font-mono text-neon-fuchsia truncate uppercase tracking-widest leading-none mb-1">{currentTrack.title}</h4>
          <p className="text-sm font-sans text-cyan-400 uppercase tracking-widest">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex-1 max-w-xl flex flex-col items-center gap-3">
        <div className="flex items-center gap-8">
          <button onClick={() => changeTrack(-1)} className="text-cyan-600 hover:text-cyan-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/></svg>
          </button>
          <button onClick={handlePlayPause} className={`w-14 h-14 bg-transparent border-4 border-fuchsia-500 text-fuchsia-500 rounded-none flex items-center justify-center hover:bg-fuchsia-500 hover:text-black transition-all ${isPlaying ? 'glitch-anim' : ''}`}>
            {isPlaying ? (
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            ) : (
              <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            )}
          </button>
          <button onClick={() => changeTrack(1)} className="text-cyan-600 hover:text-cyan-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M13 5l7 7-7 7M5 5l7 7-7 7"/></svg>
          </button>
        </div>
        <div className="w-full flex items-center gap-4 hidden md:flex">
          <span className="text-xs font-mono text-cyan-500">00:00</span>
          <div className="flex-1 h-3 border-2 border-cyan-400 bg-black overflow-hidden relative">
            <div className={`absolute top-0 left-0 h-full bg-fuchsia-500 transition-all duration-[2s] ${isPlaying ? 'w-[60%]' : 'w-0'}`}></div>
          </div>
          <span className="text-xs font-mono text-cyan-500">INF</span>
        </div>
      </div>

      {/* Extra Controls */}
      <div className="w-48 lg:w-72 flex justify-end items-center gap-6">
        <div className="hidden sm:flex items-center gap-2 group cursor-pointer">
          <svg className="w-5 h-5 text-fuchsia-500 group-hover:text-cyan-400 transition-colors" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/></svg>
          <div className="w-24 h-3 border-2 border-fuchsia-500 bg-black">
            <div className="h-full w-2/3 bg-cyan-400 group-hover:bg-fuchsia-500 transition-colors"></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
