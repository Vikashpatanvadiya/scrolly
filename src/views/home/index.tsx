import { FC, useEffect, useState, useRef } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import useUserSOLBalanceStore from '../../stores/useUserSOLBalanceStore';

const TABS = ['FEED', 'CASINO', 'KIDS'] as const;
type Tab = typeof TABS[number];

const Card: FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-gray-900/40 backdrop-blur-md border border-white/5 rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 hover:shadow-indigo-500/10 ${className}`}>
    {children}
  </div>
);

const GameHeader: FC<{ title: string; subtitle: string; icon: string; color: string }> = ({ title, subtitle, icon, color }) => (
  <div className="flex items-center gap-3 p-4 border-b border-white/5 bg-white/5">
    <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center text-xl shadow-lg`}>
      {icon}
    </div>
    <div>
      <h3 className="font-black text-sm tracking-tight text-white">{title}</h3>
      <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{subtitle}</p>
    </div>
  </div>
);

const Snake: FC = () => {
  const [snake, setSnake] = useState([{x: 10, y: 10}]);
  const [food, setFood] = useState({x: 5, y: 5});
  const [dir, setDir] = useState({x: 0, y: -1});
  const [nextDir, setNextDir] = useState({x: 0, y: -1});
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      
      if (e.key === 'ArrowUp' && dir.y === 0) {
        setNextDir({x: 0, y: -1});
        e.preventDefault();
      } else if (e.key === 'ArrowDown' && dir.y === 0) {
        setNextDir({x: 0, y: 1});
        e.preventDefault();
      } else if (e.key === 'ArrowLeft' && dir.x === 0) {
        setNextDir({x: -1, y: 0});
        e.preventDefault();
      } else if (e.key === 'ArrowRight' && dir.x === 0) {
        setNextDir({x: 1, y: 0});
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dir, gameOver]);

  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      setDir(nextDir);
      setSnake(prev => {
        const head = {x: prev[0].x + nextDir.x, y: prev[0].y + nextDir.y};
        if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20 || prev.find(s => s.x === head.x && s.y === head.y)) {
          setGameOver(true);
          return prev;
        }
        const newSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 1);
          setFood({x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20)});
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [nextDir, food, gameOver]);

  const handleDirectionClick = (newDir: {x: number, y: number}) => {
    if (gameOver) return;
    if (newDir.x !== 0 && dir.x === 0) setNextDir(newDir);
    if (newDir.y !== 0 && dir.y === 0) setNextDir(newDir);
  };

  return (
    <Card>
      <GameHeader title="NEON SLITHER" subtitle="Classic Arcade" icon="🐍" color="bg-green-500/20 text-green-400" />
      <div className="p-6 flex flex-col items-center">
        <div className="flex justify-between w-full mb-4 px-2">
          <div className="text-[10px] font-black text-white/30 uppercase tracking-widest">Score</div>
          <div className="text-xl font-black text-green-400 tabular-nums animate-pulse">{score.toString().padStart(3, '0')}</div>
        </div>
        
        <div className="relative bg-black/60 rounded-2xl border-2 border-white/5 shadow-inner overflow-hidden" style={{width: 240, height: 240}}>
          {snake.map((s, i) => (
            <div 
              key={i} 
              className="absolute bg-green-400 rounded-sm shadow-[0_0_10px_rgba(74,222,128,0.5)] transition-all duration-100" 
              style={{left: s.x*12, top: s.y*12, width: 11, height: 11, opacity: 1 - (i * 0.03)}} 
            />
          ))}
          <div 
            className="absolute bg-red-500 rounded-full animate-bounce shadow-[0_0_15px_rgba(239,68,68,0.8)]" 
            style={{left: food.x*12 + 2, top: food.y*12 + 2, width: 8, height: 8}} 
          />
          {gameOver && (
            <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center backdrop-blur-sm animate-in fade-in zoom-in duration-300">
              <p className="text-red-500 font-black text-3xl tracking-tighter mb-1">CRASHED</p>
              <p className="text-[10px] font-bold text-white/40 uppercase mb-6">Final Score: {score}</p>
              <button 
                onClick={() => {setSnake([{x: 10, y: 10}]); setGameOver(false); setScore(0); setDir({x:0, y:-1}); setNextDir({x:0, y:-1});}} 
                className="px-8 py-3 bg-white text-black text-xs font-black rounded-full hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10"
              >
                RETRY
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 mt-8">
          <div /> 
          <button onClick={() => handleDirectionClick({x: 0, y: -1})} className="w-12 h-12 rounded-2xl bg-white/5 hover:bg-white/10 active:bg-white/20 flex items-center justify-center text-xl transition-all">↑</button> 
          <div />
          <button onClick={() => handleDirectionClick({x: -1, y: 0})} className="w-12 h-12 rounded-2xl bg-white/5 hover:bg-white/10 active:bg-white/20 flex items-center justify-center text-xl transition-all">←</button> 
          <button onClick={() => handleDirectionClick({x: 0, y: 1})} className="w-12 h-12 rounded-2xl bg-white/5 hover:bg-white/10 active:bg-white/20 flex items-center justify-center text-xl transition-all">↓</button> 
          <button onClick={() => handleDirectionClick({x: 1, y: 0})} className="w-12 h-12 rounded-2xl bg-white/5 hover:bg-white/10 active:bg-white/20 flex items-center justify-center text-xl transition-all">→</button>
        </div>
        <p className="text-center text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] mt-4">Use arrow keys or buttons</p>
      </div>
    </Card>
  );
};

const Sudoku: FC = () => {
  const initial = [1, 0, 3, 0, 0, 0, 2, 1, 0, 1, 0, 2, 2, 4, 0, 3];
  const solution = [1, 2, 3, 4, 4, 3, 2, 1, 3, 1, 4, 2, 2, 4, 1, 3];
  const [board, setBoard] = useState(initial);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (board.every((v, i) => v === solution[i])) setComplete(true);
  }, [board]);

  const handleChange = (i: number, value: string) => {
    if (initial[i] !== 0 || complete) return;
    
    if (value === '') {
      const next = [...board];
      next[i] = 0;
      setBoard(next);
      return;
    }
    
    const num = parseInt(value);
    if (!isNaN(num) && num >= 1 && num <= 4) {
      const next = [...board];
      next[i] = num;
      setBoard(next);
    }
  };

  return (
    <Card>
      <GameHeader title="LOGIC GRID" subtitle="4x4 Brain Trainer" icon="🔢" color="bg-blue-500/20 text-blue-400" />
      <div className="p-6 flex flex-col items-center">
        <div className="grid grid-cols-4 gap-2 bg-white/5 p-2 rounded-2xl shadow-inner mb-6">
          {board.map((v, i) => (
            <input 
              key={i} 
              type="text" 
              inputMode="numeric"
              pattern="[1-4]"
              maxLength={1}
              value={v || ''} 
              onChange={e => handleChange(i, e.target.value)}
              className={`w-12 h-12 text-center text-lg font-black rounded-xl transition-all duration-300 ${
                initial[i] !== 0 
                  ? 'bg-transparent text-blue-400 opacity-50 cursor-not-allowed' 
                  : 'bg-white/10 text-white focus:bg-white focus:text-black focus:ring-4 focus:ring-blue-500/20 outline-none'
              } ${v && v !== solution[i] && initial[i] === 0 ? 'text-red-500' : ''}`}
              style={{
                WebkitAppearance: 'none',
                MozAppearance: 'textfield'
              }}
              disabled={initial[i] !== 0 || complete}
            />
          ))}
        </div>
        {complete ? (
          <div className="text-center animate-in fade-in slide-in-from-top-2">
            <p className="text-green-400 font-black mb-4">BRAIN POWER +100</p>
            <button onClick={() => {setBoard(initial); setComplete(false)}} className="px-6 py-2 bg-white/10 text-white text-[10px] font-black rounded-full hover:bg-white/20 transition-all uppercase tracking-widest">Reset Board</button>
          </div>
        ) : (
          <button onClick={() => setBoard(initial)} className="text-[10px] font-black text-white/20 hover:text-white/40 uppercase tracking-widest transition-all">Clear Board</button>
        )}
      </div>
    </Card>
  );
};

const DragonJump: FC = () => {
  const [playerY, setPlayerY] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [obstacles, setObstacles] = useState<Array<{ id: number; x: number; height: number; type: 'cactus' | 'bird' }>>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameSpeed, setGameSpeed] = useState(5);
  const gameStateRef = useRef({ playerY: 0, velocity: 0, obstacles: [] as Array<{ id: number; x: number; height: number; type: 'cactus' | 'bird' }>, gameSpeed: 5, nextId: 0, lastSpawn: 0, spawnInterval: 1500 });
  const containerRef = useRef<HTMLDivElement>(null);

  const GRAVITY = 0.8;
  const JUMP_FORCE = -15;
  const GROUND_Y = 0;
  const PLAYER_X = 50;
  const PLAYER_SIZE = 40;
  const OBSTACLE_WIDTH = 20;
  const GAME_HEIGHT = 160;

  const jump = () => {
    if (gameOver) {
      reset();
      return;
    }
    if (gameStateRef.current.playerY === GROUND_Y) {
      gameStateRef.current.velocity = JUMP_FORCE;
      setVelocity(JUMP_FORCE);
    }
  };

  const reset = () => {
    gameStateRef.current = { playerY: 0, velocity: 0, obstacles: [], gameSpeed: 5, nextId: 0, lastSpawn: 0, spawnInterval: 1500 };
    setPlayerY(0);
    setVelocity(0);
    setObstacles([]);
    setScore(0);
    setGameOver(false);
    setGameSpeed(5);
  };

  useEffect(() => {
    gameStateRef.current.playerY = playerY;
  }, [playerY]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver) return;

    const gameLoop = setInterval(() => {
      const state = gameStateRef.current;
      
      // Gravity and movement
      state.velocity += GRAVITY;
      state.playerY = Math.max(GROUND_Y, state.playerY - state.velocity);
      if (state.playerY <= GROUND_Y) {
        state.playerY = GROUND_Y;
        state.velocity = 0;
      }
      setPlayerY(state.playerY);

      const containerWidth = containerRef.current?.clientWidth || 400;
      const now = Date.now();
      
      // Spawning
      if (now - state.lastSpawn > state.spawnInterval) {
        state.lastSpawn = now;
        const type = Math.random() > 0.8 ? 'bird' : 'cactus';
        state.obstacles.push({
          id: state.nextId++,
          x: containerWidth,
          height: type === 'bird' ? 30 : (Math.random() > 0.5 ? 40 : 50),
          type
        });
      }

      // Update obstacles
      state.obstacles = state.obstacles.map(obs => ({ ...obs, x: obs.x - state.gameSpeed }));
      const remainingObstacles = state.obstacles.filter(obs => obs.x > -OBSTACLE_WIDTH);
      state.obstacles = remainingObstacles;
      setObstacles([...remainingObstacles]);

      // Difficulty
      state.gameSpeed = Math.min(state.gameSpeed + 0.002, 12);
      setGameSpeed(state.gameSpeed);
      state.spawnInterval = Math.max(800, 1500 - (state.gameSpeed - 5) * 100);

      setScore(s => s + 1);

      // Collision
      state.obstacles.forEach(obs => {
        const padding = 10;
        const obsLeft = obs.x + padding;
        const obsRight = obs.x + OBSTACLE_WIDTH - padding;
        const playerLeft = PLAYER_X + padding;
        const playerRight = PLAYER_X + PLAYER_SIZE - padding;
        
        const obsBottom = obs.type === 'bird' ? 60 : 0;
        const obsTop = obsBottom + obs.height;
        const playerBottom = state.playerY;
        const playerTop = state.playerY + PLAYER_SIZE;

        if (
          playerRight > obsLeft && 
          playerLeft < obsRight && 
          playerTop > obsBottom && 
          playerBottom < obsTop
        ) {
          setGameOver(true);
        }
      });
    }, 16);

    return () => clearInterval(gameLoop);
  }, [gameOver]);

  return (
    <Card>
      <GameHeader title="SKY RUSH" subtitle="Dino Runner Style" icon="🦖" color="bg-gray-500/20 text-gray-400" />
      <div className="p-6" onClick={jump}>
        <div ref={containerRef} className="relative w-full h-40 rounded-3xl overflow-hidden cursor-pointer shadow-inner bg-[#f7f7f7] border-2 border-gray-200">
          <div className="absolute top-4 right-6 text-2xl font-black text-gray-400 tabular-nums">{score.toString().padStart(5, '0')}</div>
          
          {/* Ground line */}
          <div className="absolute bottom-4 w-full h-[2px] bg-gray-300" />
          
          {/* Player */}
          <div 
            className="absolute z-20 flex items-center justify-center text-2xl -scale-x-100"
            style={{
              bottom: `${playerY + 4}px`,
              left: `${PLAYER_X}px`,
              width: `${PLAYER_SIZE}px`,
              height: `${PLAYER_SIZE}px`,
            }}
          >
            {gameOver ? '💀' : '🦖'}
          </div>
          
          {/* Obstacles */}
          {obstacles.map(obs => (
            <div
              key={obs.id}
              className="absolute flex items-center justify-center text-xl"
              style={{
                bottom: `${(obs.type === 'bird' ? 60 : 0) + 4}px`,
                left: `${obs.x}px`,
                width: `${OBSTACLE_WIDTH}px`,
                height: `${obs.height}px`,
              }}
            >
              {obs.type === 'bird' ? '🐦' : '🌵'}
            </div>
          ))}
          
          {gameOver && (
            <div className="absolute inset-0 bg-white/60 flex flex-col items-center justify-center backdrop-blur-[1px] animate-in fade-in duration-300">
              <p className="text-gray-600 font-black text-2xl mb-4 tracking-widest">GAME OVER</p>
              <button 
                onClick={(e) => {e.stopPropagation(); reset()}} 
                className="p-3 bg-gray-100 rounded-full hover:bg-gray-200 transition-all text-2xl"
              >
                🔄
              </button>
            </div>
          )}
        </div>
        <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-4">Press Space or Click to Jump</p>
      </div>
    </Card>
  );
};

const Mines: FC<{ balance: number; onBalanceChange: (delta: number) => void }> = ({ balance, onBalanceChange }) => {
  const [bet, setBet] = useState(10);
  const [mineCount, setMineCount] = useState(3);
  const [grid, setGrid] = useState<Array<{ type: 'gem' | 'mine'; revealed: boolean }>>([]);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'ended'>('betting');
  const [multiplier, setMultiplier] = useState(1);
  const [potentialWin, setPotentialWin] = useState(0);

  const startLevel = () => {
    if (balance < bet) return;
    onBalanceChange(-bet);
    const newGrid = Array(25).fill(null).map(() => ({ type: 'gem' as const, revealed: false }));
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const idx = Math.floor(Math.random() * 25);
      if (newGrid[idx].type === 'gem') {
        newGrid[idx].type = 'mine';
        minesPlaced++;
      }
    }
    setGrid(newGrid);
    setGameState('playing');
    setMultiplier(1);
    setPotentialWin(bet);
  };

  const calculateNextMultiplier = (currentRevealed: number) => {
    const total = 25;
    const remainingGems = total - mineCount - currentRevealed;
    const probabilityOfMine = mineCount / (total - currentRevealed);
    return 1 / (1 - probabilityOfMine);
  };

  const clickCell = (idx: number) => {
    if (gameState !== 'playing' || grid[idx].revealed) return;

    const newGrid = [...grid];
    newGrid[idx].revealed = true;
    setGrid(newGrid);

    if (newGrid[idx].type === 'mine') {
      setGameState('ended');
      setPotentialWin(0);
    } else {
      const revealedGems = newGrid.filter(c => c.revealed && c.type === 'gem').length;
      const nextMult = multiplier * calculateNextMultiplier(revealedGems - 1);
      setMultiplier(nextMult);
      setPotentialWin(Math.floor(bet * nextMult));
      
      if (revealedGems === 25 - mineCount) {
        cashOut();
      }
    }
  };

  const cashOut = () => {
    if (gameState !== 'playing') return;
    onBalanceChange(potentialWin);
    setGameState('ended');
  };

  return (
    <Card className="bg-[#0f1923] border-[#213743]">
      <GameHeader title="MINES" subtitle="Risk & Reward" icon="💣" color="bg-blue-500/20 text-blue-400" />
      <div className="p-6 grid md:grid-cols-[1fr,2fr] gap-8">
        <div className="space-y-6">
          <div className="bg-[#1a2c38] p-4 rounded-xl space-y-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Bet Amount</label>
              <div className="relative">
                <input 
                  type="number" value={bet} onChange={e => setBet(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-[#0f1923] border border-[#213743] rounded-lg py-3 px-4 text-white font-black"
                  disabled={gameState === 'playing'}
                />
                <span className="absolute right-4 top-3 text-yellow-500">🪙</span>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Mines ({mineCount})</label>
              <input 
                type="range" min="1" max="24" value={mineCount} onChange={e => setMineCount(parseInt(e.target.value))}
                className="w-full accent-blue-500"
                disabled={gameState === 'playing'}
              />
            </div>
            {gameState === 'betting' || gameState === 'ended' ? (
              <button onClick={startLevel} className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-lg transition-all shadow-lg shadow-blue-500/20">
                BET
              </button>
            ) : (
              <button onClick={cashOut} className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-black rounded-lg transition-all animate-pulse">
                CASH OUT ({potentialWin} 🪙)
              </button>
            )}
          </div>
          
          <div className="bg-[#1a2c38] p-4 rounded-xl">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-1">
              <span className="text-gray-400">Next Multiplier</span>
              <span className="text-green-400">{(multiplier * calculateNextMultiplier(grid.filter(c => c.revealed).length)).toFixed(2)}x</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 bg-[#1a2c38] p-4 rounded-2xl shadow-2xl">
          {grid.length > 0 ? grid.map((cell, i) => (
            <button
              key={i}
              onClick={() => clickCell(i)}
              className={`aspect-square rounded-lg flex items-center justify-center text-2xl transition-all duration-300 ${
                cell.revealed 
                  ? (cell.type === 'mine' ? 'bg-red-500/20 shadow-inner' : 'bg-blue-500/20 shadow-inner')
                  : 'bg-[#2f4553] hover:bg-[#3c5464] active:scale-95 shadow-lg shadow-black/20'
              }`}
              disabled={gameState !== 'playing' || cell.revealed}
            >
              {cell.revealed ? (cell.type === 'mine' ? '💣' : '💎') : ''}
            </button>
          )) : Array(25).fill(0).map((_, i) => (
            <div key={i} className="aspect-square rounded-lg bg-[#2f4553] opacity-50" />
          ))}
        </div>
      </div>
    </Card>
  );
};

const HelicopterMoonShot: FC<{ balance: number; onBalanceChange: (delta: number) => void }> = ({ balance, onBalanceChange }) => {
  const [bet, setBet] = useState(10);
  const [multiplier, setMultiplier] = useState(1.0);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'crashed'>('betting');
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    const interval = setInterval(() => {
      setMultiplier(m => {
        const crashChance = 0.01 + (m * 0.005);
        if (Math.random() < crashChance) {
          setGameState('crashed');
          setHistory(prev => [m, ...prev].slice(0, 5));
          return m;
        }
        return parseFloat((m + 0.02).toFixed(2));
      });
    }, 100);
    return () => clearInterval(interval);
  }, [gameState]);

  const start = () => {
    if (balance < bet) return;
    onBalanceChange(-bet);
    setMultiplier(1.0);
    setGameState('playing');
  };

  const cashOut = () => {
    if (gameState !== 'playing') return;
    onBalanceChange(Math.floor(bet * multiplier));
    setGameState('betting');
  };

  return (
    <Card className="bg-[#0f1923]">
      <GameHeader title="SKY HIGH" subtitle="Helicopter Multiplier" icon="🚁" color="bg-green-500/20 text-green-400" />
      <div className="p-6 space-y-6">
        <div className="relative h-64 bg-[#1a2c38] rounded-3xl overflow-hidden border border-[#213743] shadow-inner">
          <div className="absolute top-8 left-1/2 -translate-x-1/2 text-7xl font-black tabular-nums transition-all duration-75">
            <span className={gameState === 'crashed' ? 'text-red-500 scale-90 blur-sm' : 'text-green-400 drop-shadow-[0_0_20px_rgba(74,222,128,0.3)]'}>
              {multiplier.toFixed(2)}x
            </span>
          </div>

          <div 
            className="absolute transition-all duration-100 ease-linear flex flex-col items-center"
            style={{ 
              bottom: `${Math.min(70, (multiplier - 1) * 20)}%`, 
              left: `${Math.min(80, (multiplier - 1) * 5)}%`,
              transform: gameState === 'crashed' ? 'rotate(180deg) translateY(-20px)' : 'none'
            }}
          >
            <div className="text-5xl animate-bounce">
              {gameState === 'crashed' ? '💥' : '🚁'}
            </div>
            {gameState === 'playing' && <div className="text-white/20 text-[8px] animate-pulse">TAKEOFF</div>}
          </div>

          <div className="absolute bottom-4 left-4 flex gap-2">
            {history.map((h, i) => (
              <span key={i} className={`text-[10px] font-black px-2 py-1 rounded bg-black/40 ${h >= 2 ? 'text-green-400' : 'text-red-400'}`}>
                {h.toFixed(2)}x
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1 bg-[#1a2c38] p-3 rounded-xl border border-[#213743]">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Wager</label>
            <input 
              type="number" value={bet} onChange={e => setBet(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-full bg-transparent text-white font-black outline-none"
              disabled={gameState === 'playing'}
            />
          </div>
          {gameState !== 'playing' ? (
            <button onClick={start} className="flex-[2] bg-green-500 hover:bg-green-600 text-white font-black rounded-xl shadow-lg shadow-green-500/20 transition-all">
              PLAY
            </button>
          ) : (
            <button onClick={cashOut} className="flex-[2] bg-yellow-500 hover:bg-yellow-600 text-black font-black rounded-xl shadow-lg shadow-yellow-500/20 transition-all animate-pulse">
              CASH OUT ({Math.floor(bet * multiplier)} 🪙)
            </button>
          )}
        </div>
      </div>
    </Card>
  );
};

const Memory: FC = () => {
  const emojis = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎸'];
  const [cards, setCards] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    const shuffled = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    setCards(shuffled);
  }, []);

  useEffect(() => {
    if (flipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = flipped;
      if (cards[first] === cards[second]) {
        setMatched([...matched, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  }, [flipped]);

  const handleFlip = (index: number) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
    setFlipped([...flipped, index]);
  };

  const reset = () => {
    const shuffled = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const isComplete = matched.length === cards.length;

  return (
    <Card>
      <GameHeader title="MEMORY MATCH" subtitle="Card Flip Challenge" icon="🃏" color="bg-pink-500/20 text-pink-400" />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Moves: {moves}</div>
          <button onClick={reset} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black text-pink-400 transition-all">RESET</button>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {cards.map((emoji, i) => (
            <button
              key={i}
              onClick={() => handleFlip(i)}
              className={`aspect-square rounded-2xl text-3xl font-black transition-all duration-300 ${
                flipped.includes(i) || matched.includes(i)
                  ? 'bg-white text-black scale-105 shadow-xl'
                  : 'bg-white/10 hover:bg-white/20 active:scale-95'
              }`}
              disabled={flipped.includes(i) || matched.includes(i)}
            >
              {flipped.includes(i) || matched.includes(i) ? emoji : '?'}
            </button>
          ))}
        </div>

        {isComplete && (
          <div className="text-center animate-in fade-in slide-in-from-bottom-4">
            <p className="text-pink-400 font-black text-xl mb-2">PERFECT MATCH! 🎉</p>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Completed in {moves} moves</p>
          </div>
        )}
      </div>
    </Card>
  );
};

const Kids: FC = () => {
  const [math, setMath] = useState({a: 2, b: 3});
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(false);

  const check = (n: number) => {
    if (n === math.a + math.b) {
      setScore(s => s + 1);
      setMath({a: Math.floor(Math.random()*10), b: Math.floor(Math.random()*10)});
    } else {
      setWrong(true);
      setTimeout(() => setWrong(false), 400);
    }
  };
  
  return (
    <div className="space-y-6">
      <Card className="border-cyan-500/10">
        <GameHeader title="STAR MATH" subtitle="Junior Arithmetic" icon="✨" color="bg-cyan-500/20 text-cyan-400" />
        <div className="p-8 flex flex-col items-center">
          <div className="w-full flex justify-between items-center mb-10">
            <div className="px-4 py-1.5 bg-cyan-500/10 rounded-full border border-cyan-500/20">
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Stars: {score}</span>
            </div>
            <div className="text-2xl animate-bounce">🎈</div>
          </div>
          
          <div className={`relative px-12 py-8 bg-white rounded-[2.5rem] shadow-2xl mb-12 transition-all duration-300 ${wrong ? 'rotate-3 scale-95 bg-red-100' : 'hover:scale-105'}`}>
            <div className="text-6xl font-black text-black tracking-tighter">
              {math.a}<span className="text-cyan-500 mx-2">+</span>{math.b}
            </div>
            <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-cyan-500 rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-cyan-500/40">❓</div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            {[math.a+math.b, math.a+math.b+1, math.a+math.b-1, 12].sort((a,b)=>a-b).map((n, i) => (
              <button 
                key={i} 
                onClick={() => check(n)} 
                className="py-6 rounded-3xl bg-white/5 border border-white/5 text-2xl font-black text-white hover:bg-cyan-500 hover:text-white transition-all active:scale-90 shadow-xl"
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export const HomeView: FC = () => {
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const [activeTab, setActiveTab] = useState<Tab>('FEED');
  const [casinoBalance, setCasinoBalance] = useState(500);
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  const { getUserSOLBalance } = useUserSOLBalanceStore();
  const [walletBalance, setWalletBalance] = useState<number | null>(null);

  useEffect(() => {
    if (!publicKey) {
      setWalletBalance(null);
      return;
    }

    (async () => {
      const balance = await getUserSOLBalance(publicKey, connection);
      setWalletBalance(balance || 0);
    })();
  }, [publicKey, connection, getUserSOLBalance]);

  return (
    <div className="md:hero mx-auto p-4">
      <div className="md:hero-content flex flex-col w-full max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-12 mb-10 w-full">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="mb-8 inline-flex items-center rounded-full bg-white/5 p-1.5 border border-white/10 shadow-2xl backdrop-blur-xl">
              {TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setSelectedGame(null);
                  }}
                  className={`px-8 md:px-10 py-3 rounded-full text-xs md:text-sm font-black tracking-[0.2em] transition-all duration-500 ${
                    activeTab === tab
                      ? 'bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.2)]'
                      : 'text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-3">
            <div className="px-6 py-4 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-md text-center md:text-right min-w-[200px] shadow-2xl transition-all hover:border-white/20">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 mb-1">Total Balance</p>
              <p className="text-2xl font-black text-white tracking-tight">
                {casinoBalance} 🪙
              </p>
            </div>
          </div>
        </div>

        {activeTab === 'FEED' && (
          <div className="w-full">
            {!selectedGame ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <button 
                  onClick={() => setSelectedGame('SLITHER')}
                  className="group relative h-64 rounded-[2.5rem] bg-gradient-to-br from-green-500/20 to-emerald-900/40 border border-white/10 overflow-hidden transition-all hover:scale-[1.02] hover:border-green-500/30 active:scale-[0.98] shadow-2xl"
                >
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
                  <div className="relative h-full flex flex-col items-center justify-center p-8">
                    <div className="text-6xl mb-6 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">🐍</div>
                    <h2 className="text-2xl font-black text-white tracking-widest mb-2">NEON SLITHER</h2>
                    <p className="text-[10px] font-bold text-green-400/60 uppercase tracking-[0.3em]">Classic Arcade Action</p>
                    <div className="mt-6 px-6 py-2 rounded-full bg-white/10 text-[10px] font-black text-white border border-white/10 group-hover:bg-white group-hover:text-black transition-all">PLAY NOW</div>
                  </div>
                </button>

                <button 
                  onClick={() => setSelectedGame('RUSH')}
                  className="group relative h-64 rounded-[2.5rem] bg-gradient-to-br from-gray-500/20 to-gray-900/40 border border-white/10 overflow-hidden transition-all hover:scale-[1.02] hover:border-gray-400/30 active:scale-[0.98] shadow-2xl"
                >
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
                  <div className="relative h-full flex flex-col items-center justify-center p-8">
                    <div className="text-6xl mb-6 group-hover:scale-125 group-hover:-rotate-12 transition-all duration-500">🦖</div>
                    <h2 className="text-2xl font-black text-white tracking-widest mb-2">SKY RUSH</h2>
                    <p className="text-[10px] font-bold text-gray-400/60 uppercase tracking-[0.3em]">Endless Reflex Challenge</p>
                    <div className="mt-6 px-6 py-2 rounded-full bg-white/10 text-[10px] font-black text-white border border-white/10 group-hover:bg-white group-hover:text-black transition-all">PLAY NOW</div>
                  </div>
                </button>
              </div>
            ) : (
              <div className="animate-in zoom-in-95 duration-500">
                <button 
                  onClick={() => setSelectedGame(null)}
                  className="mb-6 flex items-center gap-2 text-[10px] font-black text-white/40 hover:text-white transition-all uppercase tracking-widest group"
                >
                  <span className="group-hover:-translate-x-1 transition-transform">←</span> Back to Games
                </button>
                <div className="max-w-2xl mx-auto shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                  {selectedGame === 'SLITHER' ? <Snake /> : <DragonJump />}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'CASINO' && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 w-full space-y-8">
            <Mines
              balance={casinoBalance}
              onBalanceChange={delta => setCasinoBalance(b => Math.max(0, b + delta))}
            />
            <HelicopterMoonShot
              balance={casinoBalance}
              onBalanceChange={delta => setCasinoBalance(b => Math.max(0, b + delta))}
            />
          </div>
        )}

        {activeTab === 'KIDS' && (
          <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 w-full">
            <Kids />
            <Memory />
          </div>
        )}
      </div>
    </div>
  );
};