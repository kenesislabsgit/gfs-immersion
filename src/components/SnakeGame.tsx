import React, { useState, useEffect, useCallback, useRef } from 'react';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const SPEED = 120; // ms per tick

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // Ensure food doesn't spawn on snake
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

interface SnakeGameProps {
  onScoreChange?: (score: number) => void;
}

export function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  
  const directionRef = useRef<Direction>(INITIAL_DIRECTION);
  const lastProcessedDirectionRef = useRef<Direction>(INITIAL_DIRECTION);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    lastProcessedDirectionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setHasStarted(false);
    onScoreChange?.(0);
  };

  const startGame = () => {
    if (!hasStarted) {
      setHasStarted(true);
      setIsPaused(false);
    } else if (isGameOver) {
      resetGame();
      setHasStarted(true);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (isGameOver) return;

    // Start on first key
    if (!hasStarted && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
      setHasStarted(true);
    }

    if (e.key === 'p' || e.key === 'Escape') {
      setIsPaused(prev => !prev);
      return;
    }

    if (e.key === ' ' || e.key === 'Spacebar') {
      if (isGameOver) {
        resetGame();
        setHasStarted(true);
      }
      return;
    }

    const currentDir = lastProcessedDirectionRef.current;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
        if (currentDir !== 'DOWN') directionRef.current = 'UP';
        break;
      case 'ArrowDown':
      case 's':
        if (currentDir !== 'UP') directionRef.current = 'DOWN';
        break;
      case 'ArrowLeft':
      case 'a':
        if (currentDir !== 'RIGHT') directionRef.current = 'LEFT';
        break;
      case 'ArrowRight':
      case 'd':
        if (currentDir !== 'LEFT') directionRef.current = 'RIGHT';
        break;
    }
  }, [hasStarted, isGameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const gameTick = useCallback(() => {
    if (!hasStarted || isPaused || isGameOver) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const currentDir = directionRef.current;
      lastProcessedDirectionRef.current = currentDir;

      const newHead = { ...head };
      switch (currentDir) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check wall collision
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE
      ) {
        setIsGameOver(true);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const nextScore = s + 10;
          onScoreChange?.(nextScore);
          return nextScore;
        });
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [hasStarted, isPaused, isGameOver, food, onScoreChange]);

  useEffect(() => {
    const intervalId = setInterval(gameTick, SPEED);
    return () => clearInterval(intervalId);
  }, [gameTick]);

  return (
    <div className="flex flex-col items-center relative z-10 w-full h-full max-w-[600px] max-h-[600px] glitch-bg">
      <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-12">
        {/* Abstract box behind grid */}
        <div className="absolute inset-4 bg-fuchsia-500/20 rotate-3 glitch-anim-fast pointer-events-none hidden sm:block"></div>

        {/* The Grid Canvas */}
        <div 
          className="grid bg-[#0c0c12] border-4 border-cyan-400 relative z-10 shadow-[8px_8px_0_0_#d946ef]"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(80vw, 450px)',
            height: 'min(80vw, 450px)'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.some(s => s.x === x && s.y === y) && !isHead;
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`
                  w-full h-full
                  ${isHead ? 'bg-cyan-400 z-10' : ''}
                  ${isBody ? 'bg-cyan-600/70' : ''}
                  ${isFood ? 'bg-fuchsia-500 animate-pulse z-10' : ''}
                `}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(!hasStarted || isGameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20 border-4 border-fuchsia-500 shadow-[0_0_50px_rgba(217,70,239,0.3)]">
            {isGameOver ? (
              <div className="glitch-anim">
                <h2 className="text-3xl md:text-5xl font-mono text-neon-fuchsia uppercase tracking-widest mb-4 screen-tear">FATAL_ERR</h2>
                <p className="text-cyan-400 font-mono mb-6 text-xs uppercase tracking-widest bg-black px-2 border border-cyan-500/50">MEM_LEAK: <span className="text-white text-lg ml-2">{score}</span></p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-4 bg-fuchsia-500 text-black font-sans font-bold hover:bg-cyan-400 transition-colors text-sm uppercase tracking-widest cursor-pointer shadow-[4px_4px_0_0_#fff]"
                >
                  REBOOT [SPC]
                </button>
              </div>
            ) : !hasStarted ? (
              <div className="glitch-anim-fast">
                <h2 className="text-3xl md:text-4xl font-mono text-neon-cyan uppercase tracking-wider mb-4 border-b-2 border-fuchsia-500 pb-2">SYS.INIT</h2>
                <div className="font-sans text-xs uppercase text-fuchsia-400 mb-6 space-y-2 tracking-widest bg-black p-4 border border-cyan-400/30">
                  <p>CTL: W A S D</p>
                  <p>CMD: P (HOLD)</p>
                </div>
                <button 
                  onClick={startGame}
                  className="px-6 py-4 bg-cyan-400 text-black font-sans font-bold hover:bg-fuchsia-500 transition-colors text-sm uppercase tracking-widest animate-pulse cursor-pointer shadow-[4px_4px_0_0_#fff]"
                >
                  EXECUTE
                </button>
              </div>
            ) : isPaused ? (
              <>
                <h2 className="text-3xl font-mono text-yellow-400 uppercase tracking-widest mb-6 border-y border-yellow-500 py-2 glitch-anim-fast bg-black">STANDBY</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-6 py-2 bg-transparent border-2 border-yellow-400 text-yellow-400 font-sans font-bold hover:bg-yellow-400 hover:text-black transition-colors text-xs uppercase tracking-widest"
                >
                  RESUME / P
                </button>
              </>
            ) : null}
          </div>
        )}

        {/* Game Overlay Controls from HTML Design */}
        {hasStarted && !isGameOver && (
          <div className="absolute -bottom-8 left-0 right-0 flex justify-center gap-6 z-20 pointer-events-none opacity-50">
            <div className="px-2 py-1 bg-black border-2 border-cyan-400 text-[10px] font-mono text-cyan-400 uppercase tracking-widest shadow-[2px_2px_0_0_#d946ef]">WASD: NAV</div>
            <div className="px-2 py-1 bg-black border-2 border-fuchsia-500 text-[10px] font-mono text-fuchsia-500 uppercase tracking-widest shadow-[2px_2px_0_0_#22d3ee]">SPC: RST</div>
          </div>
        )}
      </div>
    </div>
  );
}
