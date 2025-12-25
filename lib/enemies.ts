import { Vector2 } from '../utils/math';
import { Player } from './player';

export interface Enemy {
  id: number;
  position: Vector2;
  health: number;
  alive: boolean;
}

export function updateEnemies(enemies: Enemy[], player: Player): Enemy[] {
  return enemies.map(enemy => {
    if (!enemy.alive) return enemy;
    
    // Simple AI: move towards player
    const dx = player.position.x - enemy.position.x;
    const dy = player.position.y - enemy.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 1) {
      const moveSpeed = 0.01;
      enemy.position.x += (dx / distance) * moveSpeed;
      enemy.position.y += (dy / distance) * moveSpeed;
    }
    
    return enemy;
  });
}