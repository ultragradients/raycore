import { Player } from './player';
import { Vector2 } from '../utils/math';

export function handleInput(player: Player, keys: Set<string>): Player {
  const newPlayer = { ...player };
  const moveSpeed = player.speed;
  
  if (keys.has('w')) {
    newPlayer.position.x += Math.cos(player.angle) * moveSpeed;
    newPlayer.position.y += Math.sin(player.angle) * moveSpeed;
  }
  if (keys.has('s')) {
    newPlayer.position.x -= Math.cos(player.angle) * moveSpeed;
    newPlayer.position.y -= Math.sin(player.angle) * moveSpeed;
  }
  if (keys.has('a')) {
    newPlayer.angle -= 0.05;
  }
  if (keys.has('d')) {
    newPlayer.angle += 0.05;
  }
  
  // Keep player in bounds
  newPlayer.position.x = Math.max(1, Math.min(15, newPlayer.position.x));
  newPlayer.position.y = Math.max(1, Math.min(15, newPlayer.position.y));
  
  return newPlayer;
}