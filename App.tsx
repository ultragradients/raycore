import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Crosshair } from './components/Crosshair';
import { HealthBar } from './components/HealthBar';
import { ShieldBar } from './components/ShieldBar';
import { WeaponSelector } from './components/WeaponSelector';
import { Minimap } from './components/Minimap';
import { HUD } from './components/HUD';
import { Player } from './lib/player';
import { Map } from './lib/map';
import { raycast } from './lib/raycast';
import { WEAPONS } from './lib/weapons';
import { Enemy, updateEnemies } from './lib/enemies';
import { handleInput } from './lib/input';
import { NetworkManager } from './lib/network';
import { Vector2 } from '../utils/math';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

interface RemotePlayer {
  id: string;
  name: string;
  position: Vector2;
  angle: number;
  health: number;
  currentWeapon: number;
  color: string;
}

export default function RayCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [player, setPlayer] = useState<Player>(new Player());
  const [currentWeapon, setCurrentWeapon] = useState(0);
  const [health, setHealth] = useState(100);
  const [shield, setShield] = useState(50);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayer[]>([]);
  const [showMinimap, setShowMinimap] = useState(true);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'victory' | 'gameover'>('menu');
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const [isShooting, setIsShooting] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [network, setNetwork] = useState<NetworkManager | null>(null);
  const animationRef = useRef<number>();

  // Initialize enemies (only host spawns)
  useEffect(() => {
    if (isHost && gameState === 'playing') {
      const initialEnemies: Enemy[] = [];
      for (let i = 0; i < 8; i++) {
        initialEnemies.push({
          id: i,
          position: new Vector2(
            Math.random() * 14 + 1,
            Math.random() * 14 + 1
          ),
          health: 30,
          alive: true
        });
      }
      setEnemies(initialEnemies);
    }
  }, [isHost, gameState]);

  // Network setup
  const createRoom = useCallback(() => {
    if (!playerName.trim()) return;
    
    const newNetwork = new NetworkManager();
    const newRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    newNetwork.createRoom(newRoomId, playerName);
    setNetwork(newNetwork);
    setRoomId(newRoomId);
    setIsHost(true);
    setGameState('playing');
    
    newNetwork.onPlayerJoined((player) => {
      setRemotePlayers(prev => [...prev, player]);
    });
    
    newNetwork.onPlayerLeft((playerId) => {
      setRemotePlayers(prev => prev.filter(p => p.id !== playerId));
    });
    
    newNetwork.onGameStateUpdate((state) => {
      setRemotePlayers(state.players.filter(p => p.id !== newNetwork.localPlayerId));
      if (isHost) {
        setEnemies(state.enemies);
      }
    });
  }, [playerName, isHost]);

  const joinRoom = useCallback(() => {
    if (!playerName.trim() || !roomId.trim()) return;
    
    const newNetwork = new NetworkManager();
    
    newNetwork.joinRoom(roomId, playerName);
    setNetwork(newNetwork);
    setIsHost(false);
    setGameState('playing');
    
    newNetwork.onGameStateUpdate((state) => {
      setRemotePlayers(state.players.filter(p => p.id !== newNetwork.localPlayerId));
      setEnemies(state.enemies);
    });
  }, [playerName, roomId]);

  // Input handlers
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys(prev => new Set(prev).add(e.key.toLowerCase()));
      
      if (e.key >= '0' && e.key <= '9') {
        const weaponIndex = e.key === '0' ? 9 : parseInt(e.key) - 1;
        if (weaponIndex < WEAPONS.length) {
          setCurrentWeapon(weaponIndex);
        }
      }
      
      if (e.key.toLowerCase() === 'm') {
        setShowMinimap(prev => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys(prev => {
        const newKeys = new Set(prev);
        newKeys.delete(e.key.toLowerCase());
        return newKeys;
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const rect = canvas.getBoundingClientRect();
      const centerX = rect.width / 2;
      const deltaX = e.clientX - rect.left - centerX;
      
      setPlayer(prev => ({
        ...prev,
        angle: prev.angle + deltaX * 0.002
      }));
    };

    const handleMouseDown = () => setIsShooting(true);
    const handleMouseUp = () => setIsShooting(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [gameState]);

  // Network sync
  useEffect(() => {
    if (!network || gameState !== 'playing') return;
    
    const syncInterval = setInterval(() => {
      network.updateGameState({
        localPlayer: {
          position: player.position,
          angle: player.angle,
          health,
          currentWeapon
        },
        enemies: isHost ? enemies : undefined
      });
    }, 50);
    
    return () => clearInterval(syncInterval);
  }, [network, player, health, currentWeapon, enemies, isHost, gameState]);

  // Game loop
  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameState !== 'playing') return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Update player
    setPlayer(prev => handleInput(prev, keys));

    // Update enemies (host only)
    if (isHost) {
      setEnemies(prev => updateEnemies(prev, player));
    }

    // Raycasting
    const rays = raycast(player.position, player.angle, Map);
    
    // Clear and render
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Floor
    const gradient = ctx.createLinearGradient(0, canvas.height / 2, 0, canvas.height);
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(1, '#0f172a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, canvas.height / 2, canvas.width, canvas.height / 2);
    
    // Ceiling
    const ceilingGradient = ctx.createLinearGradient(0, 0, 0, canvas.height / 2);
    ceilingGradient.addColorStop(0, '#0f172a');
    ceilingGradient.addColorStop(1, '#1e293b');
    ctx.fillStyle = ceilingGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height / 2);
    
    // Walls
    const rayWidth = canvas.width / rays.length;
    rays.forEach((ray, i) => {
      const distance = ray.distance * Math.cos(ray.angle - player.angle);
      const wallHeight = (canvas.height / distance) * 0.8;
      const wallTop = (canvas.height - wallHeight) / 2;
      
      const brightness = Math.max(0.2, 1 - distance / 15);
      const color = ray.isWall ? 
        `rgba(139, 92, 246, ${brightness})` : 
        `rgba(6, 182, 212, ${brightness})`;
      
      ctx.fillStyle = color;
      ctx.fillRect(i * rayWidth, wallTop, rayWidth + 1, wallHeight);
      
      if (i % 4 === 0) {
        ctx.strokeStyle = `rgba(0, 0, 0, ${brightness * 0.3})`;
        ctx.beginPath();
        ctx.moveTo(i * rayWidth, wallTop);
        ctx.lineTo(i * rayWidth, wallTop + wallHeight);
        ctx.stroke();
      }
    });

    // Draw enemies
    enemies.forEach(enemy => {
      if (!enemy.alive) return;
      
      const dx = enemy.position.x - player.position.x;
      const dy = enemy.position.y - player.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) - player.angle;
      
      let normalizedAngle = angle;
      while (normalizedAngle > Math.PI) normalizedAngle -= 2 * Math.PI;
      while (normalizedAngle < -Math.PI) normalizedAngle += 2 * Math.PI;
      
      if (Math.abs(normalizedAngle) < Math.PI / 2) {
        const screenX = (normalizedAngle + Math.PI / 2) / Math.PI * canvas.width;
        const enemyHeight = (canvas.height / distance) * 0.6;
        const enemyTop = (canvas.height - enemyHeight) / 2;
        
        const brightness = Math.max(0.3, 1 - distance / 10);
        ctx.fillStyle = `rgba(239, 68, 68, ${brightness})`;
        ctx.fillRect(screenX - enemyHeight / 4, enemyTop, enemyHeight / 2, enemyHeight);
        
        ctx.fillStyle = `rgba(0, 0, 0, ${brightness * 0.5})`;
        ctx.fillRect(screenX - enemyHeight / 8, enemyTop + enemyHeight * 0.2, enemyHeight / 4, enemyHeight * 0.1);
      }
    });

    // Draw remote players
    remotePlayers.forEach(remotePlayer => {
      const dx = remotePlayer.position.x - player.position.x;
      const dy = remotePlayer.position.y - player.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) - player.angle;
      
      let normalizedAngle = angle;
      while (normalizedAngle > Math.PI) normalizedAngle -= 2 * Math.PI;
      while (normalizedAngle < -Math.PI) normalizedAngle += 2 * Math.PI;
      
      if (Math.abs(normalizedAngle) < Math.PI / 2) {
        const screenX = (normalizedAngle + Math.PI / 2) / Math.PI * canvas.width;
        const playerHeight = (canvas.height / distance) * 0.7;
        const playerTop = (canvas.height - playerHeight) / 2;
        
        const brightness = Math.max(0.4, 1 - distance / 10);
        ctx.fillStyle = remotePlayer.color || `rgba(34, 197, 94, ${brightness})`;
        ctx.fillRect(screenX - playerHeight / 4, playerTop, playerHeight / 2, playerHeight);
        
        // Player name
        ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
        ctx.font = '12px monospace';
        ctx.fillText(remotePlayer.name, screenX - 20, playerTop - 5);
      }
    });

    // Handle shooting
    if (isShooting) {
      const weapon = WEAPONS[currentWeapon];
      if (weapon.ammo > 0) {
        weapon.ammo--;
        
        // Check hits
        enemies.forEach(enemy => {
          if (!enemy.alive) return;
          
          const dx = enemy.position.x - player.position.x;
          const dy = enemy.position.y - player.position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx) - player.angle;
          
          let normalizedAngle = angle;
          while (normalizedAngle > Math.PI) normalizedAngle -= 2 * Math.PI;
          while (normalizedAngle < -Math.PI) normalizedAngle += 2 * Math.PI;
          
          if (Math.abs(normalizedAngle) < 0.05 && distance < 10) {
            enemy.health -= weapon.damage;
            if (enemy.health <= 0) {
              enemy.alive = false;
            }
          }
        });
      }
    }

    animationRef.current = requestAnimationFrame(gameLoop);
  }, [player, enemies, remotePlayers, keys, isShooting, currentWeapon, health, gameState, isHost]);

  useEffect(() => {
    if (gameState === 'playing') {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameLoop, gameState]);

  if (gameState === 'menu') {
    return (
      <div className="w-full h-screen bg-slate-900 flex items-center justify-center">
        <Card className="w-96 bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-cyan-400">RayCore Online</CardTitle>
            <CardDescription className="text-center text-slate-400">
              Multiplayer Raycast Shooter
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-slate-300">Player Name</Label>
              <Input
                id="name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name"
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
            
            <div className="space-y-2">
              <Button 
                onClick={createRoom}
                disabled={!playerName.trim()}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                Create Room
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-600" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-slate-800 px-2 text-slate-400">Or</span>
                </div>
              </div>
              
              <div>
                <Label htmlFor="room" className="text-slate-300">Room Code</Label>
                <Input
                  id="room"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  placeholder="Enter room code"
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              
              <Button 
                onClick={joinRoom}
                disabled={!playerName.trim() || !roomId.trim()}
                className="w-full bg-cyan-600 hover:bg-cyan-700"
              >
                Join Room
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden">
      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        width={1200}
        height={700}
        className="absolute inset-0 w-full h-full cursor-none"
      />
      
      {/* Crosshair */}
      <Crosshair />
      
      {/* HUD */}
      <HUD>
        <div className="absolute top-4 left-4 space-y-2">
          <HealthBar health={health} />
          <ShieldBar shield={shield} />
          <div className="bg-slate-800 bg-opacity-90 backdrop-blur-md border-slate-700 rounded-lg p-2">
            <p className="text-cyan-400 text-xs">Room: {roomId}</p>
            <p className="text-slate-300 text-xs">Players: {remotePlayers.length + 1}</p>
          </div>
        </div>
        
        <div className="absolute bottom-4 left-4">
          <WeaponSelector 
            weapons={WEAPONS} 
            currentWeapon={currentWeapon}
            onWeaponChange={setCurrentWeapon}
          />
        </div>
        
        {showMinimap && (
          <div className="absolute top-4 right-4">
            <Minimap 
              player={player}
              enemies={enemies}
              remotePlayers={remotePlayers}
              map={Map}
            />
          </div>
        )}
      </HUD>
      
      {/* Game State Overlays */}
      {gameState === 'victory' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-slate-800 rounded-2xl p-8 text-center">
            <h1 className="text-6xl font-bold text-cyan-400 mb-4">VICTORY</h1>
            <p className="text-xl text-slate-300">All enemies eliminated!</p>
          </div>
        </div>
      )}
      
      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-slate-800 rounded-2xl p-8 text-center">
            <h1 className="text-6xl font-bold text-red-400 mb-4">GAME OVER</h1>
            <p className="text-xl text-slate-300">You were defeated</p>
          </div>
        </div>
      )}
      
      {/* Controls Help */}
      <div className="absolute bottom-4 right-4 bg-slate-800 bg-opacity-75 rounded-lg p-3 text-xs text-slate-300">
        <p>WASD: Move | Mouse: Look | Click: Shoot</p>
        <p>1-0: Switch Weapons | M: Toggle Minimap</p>
      </div>
    </div>
  );
}