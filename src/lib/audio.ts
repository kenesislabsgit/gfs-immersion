export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  bpm: number;
}

export const tracks: Track[] = [
  { id: '1', title: 'Cybernetic Pulse', artist: 'AI Gen v1', duration: '∞', bpm: 120 },
  { id: '2', title: 'Neon Arp', artist: 'AI Gen v2', duration: '∞', bpm: 140 },
  { id: '3', title: 'Void Drone', artist: 'AI Gen v3', duration: '∞', bpm: 80 }
];

let audioCtx: AudioContext | null = null;
let currentOscillators: OscillatorNode[] = [];
let nextNoteTime = 0;
let currentBeat = 0;
let isPlaying = false;
let currentTrackId = '1';
let timerID: number | undefined;

const lookahead = 25.0; // ms
const scheduleAheadTime = 0.1; // s

function getContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

export function setTrack(id: string) {
  currentTrackId = id;
}

function nextNote(bpm: number) {
  const secondsPerBeat = 60.0 / bpm;
  nextNoteTime += secondsPerBeat;
  currentBeat++;
  if (currentBeat >= 16) {
    currentBeat = 0;
  }
}

function playNote(time: number) {
  const ctx = getContext();
  const index = tracks.findIndex(t => t.id === currentTrackId);
  const track = tracks[index];

  if (!track) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  // Simple procedural variations based on track
  if (currentTrackId === '1') {
    // Basic pulse: 4x4 kick-ish
    osc.type = 'triangle';
    if (currentBeat % 4 === 0) {
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(0.001, time + 0.5);
      gain.gain.setValueAtTime(0.5, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
      osc.start(time);
      osc.stop(time + 0.5);
    } else if (currentBeat % 2 === 0) {
      osc.frequency.setValueAtTime(300, time);
      gain.gain.setValueAtTime(0.1, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.start(time);
      osc.stop(time + 0.1);
    }
  } else if (currentTrackId === '2') {
    // Neon Arp
    osc.type = 'sawtooth';
    const notes = [220, 277.18, 329.63, 440]; // A, C#, E, A
    const freq = notes[currentBeat % notes.length] * (currentBeat % 8 >= 4 ? 2 : 1);
    osc.frequency.setValueAtTime(freq, time);
    
    // Quick decay filter effect
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, time);
    filter.frequency.exponentialRampToValueAtTime(100, time + 0.1);
    
    osc.disconnect();
    osc.connect(filter);
    filter.connect(gain);
    
    gain.gain.setValueAtTime(0.1, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    osc.start(time);
    osc.stop(time + 0.15);
  } else if (currentTrackId === '3') {
    // Void Drone
    const secondsPerBeat = 60.0 / track.bpm;
    osc.type = 'sine';
    const baseFreq = 110 + (Math.sin(currentBeat * Math.PI / 8) * 10);
    osc.frequency.setValueAtTime(baseFreq, time);
    
    gain.gain.setValueAtTime(0.1, time);
    gain.gain.linearRampToValueAtTime(0.2, time + secondsPerBeat / 2);
    gain.gain.linearRampToValueAtTime(0.1, time + secondsPerBeat);
    
    osc.start(time);
    osc.stop(time + secondsPerBeat);
  }
}

function scheduler() {
  const ctx = getContext();
  while (nextNoteTime < ctx.currentTime + scheduleAheadTime) {
    playNote(nextNoteTime);
    const index = tracks.findIndex(t => t.id === currentTrackId);
    nextNote(tracks[index]?.bpm || 120);
  }
  timerID = window.setTimeout(scheduler, lookahead);
}

export function toggleAudio() {
  const ctx = getContext();
  if (isPlaying) {
    window.clearTimeout(timerID);
    isPlaying = false;
    ctx.suspend();
  } else {
    isPlaying = true;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    nextNoteTime = ctx.currentTime + 0.05;
    scheduler();
  }
  return isPlaying;
}

export function startAudio() {
  if (!isPlaying) {
    toggleAudio();
  }
}

export function stopAudio() {
  if (isPlaying) {
    toggleAudio();
  }
}

export function isAudioPlaying() {
  return isPlaying;
}
