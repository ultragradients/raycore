import React, { useRef, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Player } from '../lib/player';
import { Enemy } from '../lib/enemies';
import { RemotePlayer } from '../App';
import { Vector2 } from '../utils/math';

interface MinimapProps {
  player: Player;
  enemies: Enemy[];
  remotePlayers: RemotePlayer[];
  map: number[][];
}

export const Minimap: React.FC<MinimapProps> = ({ 
  player, 
  enemies, 
  remotePlayers, 
  map 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const scale = 10;
    
    // Clear canvas
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw map
    for (let y = 0; y < map.length; y++) {
      for (let x = 0; x < map[y].length; x++) {
        if (map[y][x] === 1) {
          ctx.fillStyle = 'rgba(71, 85, 105, 0.8)';
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }
    
    // Draw enemies
    enemies.forEach(enemy => {
      if (enemy.alive) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
        ctx.beginPath();
        ctx.arc(
          enemy.position.x * scale,
          enemy.position.y * scale,
          3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    });
    
    // Draw remote players
    remotePlayers.forEach(remotePlayer => {
      ctx.fillStyle = remotePlayer.color || 'rgba(34, 197, 94, 0.9)';
      ctx.beginPath();
      ctx.arc(
        remotePlayer.position.x * scale,
        remotePlayer.position.y * scale,
        3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });
    
    // Draw local player
    ctx.fillStyle = 'rgba(6, 182, 212, 1)';
    ctx.beginPath();
    ctx.arc(
      player.position.x * scale,
      player.position.y * scale,
      4,
      0,
      Math.PI * 2
    );
    ctx.fill();
    
    // Draw player direction
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(player.position.x * scale, player.position.y * scale);
    ctx.lineTo(
      player.position.x * scale + Math.cos(player.angle) * 15,
      player.position.y * scale + Math.sin(player.angle) * 15
    );
    ctx.stroke();
  }, [player, enemies, remotePlayers, map]);
  
  return (
    <Card className="bg-slate-800 bg-opacity-90 backdrop-blur-md border-slate-700">
      <CardContent className="p-2">
        <canvas
          ref={canvasRef}
          width={160}
          height={160}
          className="rounded"
        />
      </CardContent>
    </Card>
  );
};