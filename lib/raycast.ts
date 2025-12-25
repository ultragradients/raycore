import { Vector2 } from '../utils/math';

interface Ray {
  distance: number;
  angle: number;
  isWall: boolean;
}

export function raycast(position: Vector2, angle: number, map: number[][]): Ray[] {
  const rays: Ray[] = [];
  const fov = Math.PI / 2;
  const numRays = 120;
  
  for (let i = 0; i < numRays; i++) {
    const rayAngle = angle - fov / 2 + (i / numRays) * fov;
    const ray = castRay(position, rayAngle, map);
    rays.push(ray);
  }
  
  return rays;
}

function castRay(position: Vector2, angle: number, map: number[][]): Ray {
  const maxDistance = 20;
  const stepSize = 0.01;
  let distance = 0;
  
  while (distance < maxDistance) {
    distance += stepSize;
    const x = position.x + Math.cos(angle) * distance;
    const y = position.y + Math.sin(angle) * distance;
    
    const mapX = Math.floor(x);
    const mapY = Math.floor(y);
    
    if (mapY < 0 || mapY >= map.length || mapX < 0 || mapX >= map[0].length) {
      return { distance, angle, isWall: true };
    }
    
    if (map[mapY][mapX] === 1) {
      return { distance, angle, isWall: true };
    }
  }
  
  return { distance: maxDistance, angle, isWall: false };
}