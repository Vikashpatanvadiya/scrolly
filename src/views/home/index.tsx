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
  const [obstacles, setObstacles] = useState<Array<{ id: number; x: number; height: number }>>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameSpeed, setGameSpeed] = useState(2);
  const gameStateRef = useRef({ playerY: 0, velocity: 0, obstacles: [] as Array<{ id: number; x: number; height: number }>, gameSpeed: 2, nextId: 0, lastSpawn: 0, spawnInterval: 2000 });
  const containerRef = useRef<HTMLDivElement>(null);

  const GRAVITY = 0.6;
  const JUMP_FORCE = -12;
  const GROUND_Y = 0;
  const PLAYER_X = 20;
  const PLAYER_SIZE = 32;
  const OBSTACLE_WIDTH = 16;
  const GAME_HEIGHT = 160;

  const jump = () => {
    if (gameOver || gameStateRef.current.playerY !== GROUND_Y) return;
    gameStateRef.current.velocity = JUMP_FORCE;
    setVelocity(JUMP_FORCE);
  };

  const reset = () => {
    gameStateRef.current = { playerY: 0, velocity: 0, obstacles: [], gameSpeed: 2, nextId: 0, lastSpawn: 0, spawnInterval: 2000 };
    setPlayerY(0);
    setVelocity(0);
    setObstacles([]);
    setScore(0);
    setGameOver(false);
    setGameSpeed(2);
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
      
      state.velocity += GRAVITY;
      state.playerY = Math.max(GROUND_Y, state.playerY + state.velocity);
      if (state.playerY <= GROUND_Y) {
        state.playerY = GROUND_Y;
        state.velocity = 0;
      }
      setPlayerY(state.playerY);
      setVelocity(state.velocity);

      const containerWidth = containerRef.current?.clientWidth || 400;
      const now = Date.now();
      if (now - state.lastSpawn > state.spawnInterval) {
        state.lastSpawn = now;
        state.obstacles.push({
          id: state.nextId++,
          x: containerWidth,
          height: Math.random() > 0.5 ? 30 : 40
        });
      }

      state.obstacles = state.obstacles.map(obs => ({ ...obs, x: obs.x - state.gameSpeed })).filter(obs => obs.x > -OBSTACLE_WIDTH);
      setObstacles([...state.obstacles]);

      state.gameSpeed = Math.min(state.gameSpeed + 0.001, 8);
      setGameSpeed(state.gameSpeed);
      state.spawnInterval = Math.max(1000, 2000 - state.gameSpeed * 100);

      setScore(s => s + Math.floor(state.gameSpeed * 0.1));

      state.obstacles.forEach(obs => {
        const obsLeftPx = obs.x;
        const obsRightPx = obs.x + OBSTACLE_WIDTH;
        const playerLeftPx = PLAYER_X;
        const playerRightPx = PLAYER_X + PLAYER_SIZE;
        const obsTopPx = GAME_HEIGHT - obs.height;
        const playerBottomPx = state.playerY;
        const playerTopPx = state.playerY + PLAYER_SIZE;

        if (obsRightPx > playerLeftPx && obsLeftPx < playerRightPx && playerTopPx < GAME_HEIGHT && playerBottomPx > obsTopPx) {
          setGameOver(true);
        }
      });
    }, 16);

    return () => clearInterval(gameLoop);
  }, [gameOver]);

  return (
    <Card>
      <GameHeader title="SKY RUSH" subtitle="Endless Reflex" icon="🐉" color="bg-orange-500/20 text-orange-400" />
      <div className="p-6" onClick={jump}>
        <div ref={containerRef} className="relative w-full h-40 rounded-3xl overflow-hidden cursor-pointer shadow-inner bg-gradient-to-b from-sky-900 via-indigo-900 to-purple-900">
          <div className="absolute top-4 right-6 text-2xl font-black text-white/40 tabular-nums">{score}</div>
          
          <div className="absolute bottom-0 w-full h-1 bg-white/20" />
          
          <div 
            className="absolute z-20 rounded-full"
            style={{
              bottom: `${playerY}px`,
              left: `${PLAYER_X}px`,
              width: `${PLAYER_SIZE}px`,
              height: `${PLAYER_SIZE}px`,
              backgroundColor: '#ff6b35',
              border: '3px solid #ff4500',
              boxShadow: '0 0 10px rgba(255, 107, 53, 0.8)'
            }}
          />
          
          {obstacles.map(obs => (
            <div
              key={obs.id}
              className="absolute transition-none"
              style={{
                bottom: '0px',
                left: `${obs.x}px`,
                width: `${OBSTACLE_WIDTH}px`,
                height: `${obs.height}px`,
                backgroundColor: '#4a5568'
              }}
            />
          ))}
          
          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-md animate-in fade-in duration-300">
              <p className="text-orange-500 font-black text-2xl mb-6">GAME OVER</p>
              <button 
                onClick={(e) => {e.stopPropagation(); reset()}} 
                className="px-8 py-3 bg-white text-black text-xs font-black rounded-full shadow-xl shadow-orange-500/20 active:scale-95 transition-all"
              >
                RESTART
              </button>
            </div>
          )}
        </div>
        <p className="text-center text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] mt-4">Space/Up/Tap to jump</p>
      </div>
    </Card>
  );
};

const Casino: FC<{ balance: number; onBalanceChange: (delta: number) => void }> = ({ balance, onBalanceChange }) => {
  const [betAmount, setBetAmount] = useState(50);
  const [result, setResult] = useState('');
  const [rolling, setRolling] = useState(false);
  const [crash, setCrash] = useState(1.0);
  const [active, setActive] = useState(false);
  const [crashBet, setCrashBet] = useState(50);

  const playDice = () => {
    if (balance < betAmount || rolling) return;
    setRolling(true);
    setResult('');
    onBalanceChange(-betAmount);
    
    setTimeout(() => {
      const d1 = Math.ceil(Math.random()*6);
      const d2 = Math.ceil(Math.random()*6);
      const sum = d1 + d2;
      const won = sum >= 7;
      
      if (won) {
        const winAmount = betAmount * 2;
        onBalanceChange(winAmount);
        setResult(`🎲 ${d1} + ${d2} = ${sum} | WIN +${winAmount}`);
      } else {
        setResult(`🎲 ${d1} + ${d2} = ${sum} | LOSS -${betAmount}`);
      }
      setRolling(false);
    }, 800);
  };

  const playCoin = () => {
    if (balance < betAmount || rolling) return;
    setRolling(true);
    setResult('');
    onBalanceChange(-betAmount);
    
    setTimeout(() => {
      const won = Math.random() > 0.5;
      const outcome = won ? 'HEADS' : 'TAILS';
      
      if (won) {
        const winAmount = betAmount * 2;
        onBalanceChange(winAmount);
        setResult(`🪙 ${outcome} | WIN +${winAmount}`);
      } else {
        setResult(`🪙 ${outcome} | LOSS -${betAmount}`);
      }
      setRolling(false);
    }, 800);
  };

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      setCrash(c => {
        if (Math.random() > 0.96) { 
          setActive(false);
          setResult(`💥 CRASHED at ${c.toFixed(1)}x | LOSS -${crashBet}`);
          return c; 
        }
        return parseFloat((c + 0.1).toFixed(1));
      });
    }, 100);
    return () => clearInterval(t);
  }, [active, crashBet]);

  const startCrash = () => {
    if (balance < crashBet || active) return;
    onBalanceChange(-crashBet);
    setCrash(1.0);
    setActive(true);
    setResult('');
  };

  const cashOut = () => {
    if (!active) return;
    const winAmount = Math.floor(crashBet * crash);
    onBalanceChange(winAmount);
    setResult(`✅ Cashed out at ${crash.toFixed(1)}x | WIN +${winAmount}`);
    setActive(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <GameHeader title="DICE & COIN" subtitle="Quick Luck Games" icon="🎲" color="bg-fuchsia-500/20 text-fuchsia-400" />
        <div className="p-6">
          <div className="mb-4 bg-white/5 rounded-2xl p-4">
            <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Bet Amount</label>
            <input 
              type="range" 
              min="10" 
              max="200" 
              step="10" 
              value={betAmount}
              onChange={e => setBetAmount(parseInt(e.target.value))}
              className="w-full"
              disabled={rolling}
            />
            <div className="text-center text-xl font-black text-fuchsia-400 mt-2">{betAmount} 🪙</div>
          </div>

          <div className="flex gap-3 mb-6">
            <button 
              onClick={playDice} 
              disabled={rolling || balance < betAmount} 
              className="flex-1 py-4 bg-white/5 hover:bg-white/10 active:bg-white/20 rounded-2xl border border-white/5 transition-all font-black text-xs text-fuchsia-400 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ROLL DICE
            </button>
            <button 
              onClick={playCoin} 
              disabled={rolling || balance < betAmount} 
              className="flex-1 py-4 bg-white/5 hover:bg-white/10 active:bg-white/20 rounded-2xl border border-white/5 transition-all font-black text-xs text-purple-400 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              FLIP COIN
            </button>
          </div>
          
          <div className="min-h-16 bg-black/40 rounded-2xl flex items-center justify-center border border-white/5 shadow-inner p-3">
            {rolling ? (
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-bounce" />
              </div>
            ) : (
              <span className="text-xs font-black text-white tracking-wide text-center">{result || 'PLACE YOUR BET'}</span>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <GameHeader title="MOON SHOT" subtitle="Multiplier Challenge" icon="🚀" color="bg-red-500/20 text-red-400" />
        <div className="p-6">
          <div className="mb-4 bg-white/5 rounded-2xl p-4">
            <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Crash Bet</label>
            <input 
              type="range" 
              min="10" 
              max="200" 
              step="10" 
              value={crashBet}
              onChange={e => setCrashBet(parseInt(e.target.value))}
              className="w-full"
              disabled={active}
            />
            <div className="text-center text-xl font-black text-red-400 mt-2">{crashBet} 🪙</div>
          </div>

          <div className="bg-black/60 rounded-3xl p-10 text-center border-2 border-red-500/10 shadow-inner mb-6 relative overflow-hidden">
            <div className={`text-6xl font-black tabular-nums transition-all duration-75 ${active ? 'text-red-500 scale-110 drop-shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'text-white/20'}`}>
              {crash.toFixed(1)}x
            </div>
            {active && <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-black text-red-500/40 animate-pulse uppercase tracking-[0.3em]">Rising...</div>}
          </div>

          <div className="flex gap-3">
            <button 
              onClick={startCrash} 
              disabled={active || balance < crashBet} 
              className={`flex-1 py-4 rounded-2xl font-black text-xs tracking-widest transition-all ${active || balance < crashBet ? 'bg-white/5 text-white/30 cursor-not-allowed' : 'bg-red-500 text-white shadow-lg shadow-red-500/20 active:scale-95'}`}
            >
              LAUNCH
            </button>
            <button 
              onClick={cashOut} 
              disabled={!active} 
              className={`flex-1 py-4 rounded-2xl font-black text-xs tracking-widest transition-all ${!active ? 'bg-white/5 text-white/30 cursor-not-allowed' : 'bg-green-500 text-white shadow-lg shadow-green-500/20 active:scale-95'}`}
            >
              CASH OUT
            </button>
          </div>

          {result && (
            <div className="mt-4 text-xs font-black text-center text-white/60">{result}</div>
          )}
        </div>
      </Card>
    </div>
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
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-8 mb-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-indigo-400 via-fuchsia-400 to-cyan-300">
              Play, Learn & Earn
            </h1>
            <p className="mt-2 text-sm text-white/50 max-w-xl">
              A mini arcade of casual Solana-powered games. Switch tabs, try different challenges, and keep an eye on your balance.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-right">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Wallet Balance</p>
              <p className="text-lg font-black text-white">
                {publicKey ? (
                  walletBalance !== null ? `${walletBalance.toFixed(3)} SOL` : 'Loading...'
                ) : (
                  'Connect wallet'
                )}
              </p>
            </div>
            <div className="px-4 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-[10px] font-black uppercase tracking-[0.25em] text-indigo-200">
              Arcade Mode
            </div>
          </div>
        </div>

        <div className="mb-6 inline-flex items-center rounded-full bg-white/5 p-1 border border-white/10 self-center md:self-start">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 md:px-6 py-2 rounded-full text-xs md:text-sm font-black tracking-[0.2em] transition-all ${
                activeTab === tab
                  ? 'bg-white text-black shadow-lg'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'FEED' && (
          <div className="grid md:grid-cols-2 gap-6">
            <Snake />
            <DragonJump />
          </div>
        )}

        {activeTab === 'CASINO' && (
          <Casino
            balance={casinoBalance}
            onBalanceChange={delta => setCasinoBalance(b => Math.max(0, b + delta))}
          />
        )}

        {activeTab === 'KIDS' && (
          <div className="grid md:grid-cols-2 gap-6">
            <Kids />
            <Memory />
          </div>
        )}
      </div>
    </div>
  );
};