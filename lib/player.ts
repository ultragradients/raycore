import { Vector2 } from '../utils/math';

export class Player {
  position: Vector2;
  angle: number;
  speed: number;
  
  constructor() {
    this.position = new Vector2(2, 2);
    this.angle = 0;
    this.speed = 0.05;
  }
}