import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { tracks } from './lib/audio';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="w-full h-screen bg-black text-gray-100 flex flex-col font-sans overflow-hidden relative glitch-bg selection:bg-cyan-500/50">
      {/* Background static noise and scanlines */}
      <div className="absolute inset-0 pointer-events-none z-50 mix-blend-overlay opacity-30 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]" 
           style={{ backgroundImage: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.5) 100%)' }}>
      </div>

      {/* Tearing overlay */}
      <div className="absolute inset-0 z-40 pointer-events-none bg-cyan-500/10 screen-tear mix-blend-difference hidden"></div>

      {/* Header Section */}
      <header className="h-16 border-b-4 border-fuchsia-500 flex items-center justify-between px-6 md:px-10 bg-black shrink-0 z-20 relative uppercase">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-cyan-400 flex items-center justify-center glitch-anim-fast">
            <div className="w-4 h-4 bg-black"></div>
          </div>
          <h1 className="text-xl md:text-2xl font-mono tracking-tighter text-neon-cyan glitch-anim mt-1">SYS<span className="text-neon-fuchsia">.SNAKE</span></h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-xs text-cyan-500/80 mb-1">SCORE_</span>
            <span className="text-lg md:text-2xl font-mono text-neon-cyan leading-none">{score.toString().padStart(6, '0')}</span>
          </div>
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-xs text-fuchsia-500/80 mb-1">HIGH_</span>
            <span className="text-lg md:text-2xl font-mono text-neon-fuchsia leading-none">012850</span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 flex overflow-hidden relative z-10">
        
        {/* Sidebar: Playlist */}
        <aside className="w-72 border-r-4 border-cyan-400 bg-black flex flex-col z-20 hidden md:flex">
          <div className="p-6 flex flex-col h-full bg-fuchsia-500/5 relative overflow-hidden">
            {/* abstract shapes */}
            <div className="absolute -top-10 -right-10 w-20 h-20 bg-fuchsia-500/20 rotate-45 glitch-anim"></div>

            <h2 className="text-xl font-mono uppercase text-gray-400 mb-6 border-b-2 border-fuchsia-500 pb-2">_TX_ACTIVE</h2>
            
            <div className="space-y-4 flex-1">
              {tracks.map((track, i) => (
                <div key={track.id} className={`p-4 flex items-center gap-4 group cursor-pointer border-l-4 transition-all ${i === 0 ? 'bg-cyan-500/20 border-cyan-400' : 'border-transparent hover:border-fuchsia-500 hover:bg-fuchsia-500/10'}`}>
                  <div className={`w-10 h-10 flex items-center justify-center ${i === 0 ? 'bg-cyan-400 text-black' : 'bg-gray-800 text-gray-500 group-hover:text-fuchsia-400 group-hover:bg-black'}`}>
                    <span className="font-mono text-xs">[{i}].</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xl truncate tracking-tight ${i === 0 ? 'text-neon-cyan' : 'text-gray-300 group-hover:text-fuchsia-400'}`}>{track.title}</p>
                    <p className={`text-xs uppercase ${i === 0 ? 'text-fuchsia-400' : 'text-gray-600'}`}>{track.artist}</p>
                  </div>
                  {i === 0 && <div className="w-3 h-3 bg-cyan-400"></div>}
                </div>
              ))}
            </div>

            <div className="mt-auto">
              <div className="p-4 bg-black border-2 border-cyan-400 relative">
                <div className="absolute top-0 right-0 w-2 h-2 bg-fuchsia-500 glitch-anim-fast"></div>
                <p className="text-xs text-gray-500 uppercase mb-2">/SYS_STATUS/</p>
                <p className="text-lg font-sans text-cyan-400 tracking-widest">CONN_ESTBLSHD</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Area: Snake Game */}
        <section className="flex-1 relative flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-[linear-gradient(rgba(0,0,0,0)_50%,rgba(0,255,255,0.05)_50%)] bg-[length:100%_4px]">
          <div className="absolute inset-0 opacity-[0.1] mix-blend-screen pointer-events-none" style={{ backgroundImage: 'radial-gradient(#0ff 2px, transparent 0)', backgroundSize: '40px 40px' }}></div>
          <div className="absolute left-10 top-10 text-cyan-400/20 font-mono text-9xl hidden lg:block opacity-30 select-none">err_</div>
          <div className="absolute right-10 bottom-10 text-fuchsia-500/20 font-mono text-9xl hidden lg:block opacity-30 select-none -rotate-12">_0x0</div>
          
          <SnakeGame onScoreChange={setScore} />
        </section>
      </main>

      {/* Player Bar */}
      <MusicPlayer />
    </div>
  );
}

