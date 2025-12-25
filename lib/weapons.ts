export interface Weapon {
  name: string;
  damage: number;
  ammo: number;
  maxAmmo: number;
  fireRate: number;
  reloadTime: number;
}

export const WEAPONS: Weapon[] = [
  { name: 'Pistol', damage: 10, ammo: 12, maxAmmo: 12, fireRate: 300, reloadTime: 1500 },
  { name: 'Shotgun', damage: 25, ammo: 8, maxAmmo: 8, fireRate: 800, reloadTime: 2000 },
  { name: 'SMG', damage: 8, ammo: 30, maxAmmo: 30, fireRate: 100, reloadTime: 1800 },
  { name: 'Rifle', damage: 15, ammo: 20, maxAmmo: 20, fireRate: 200, reloadTime: 1600 },
  { name: 'Sniper', damage: 50, ammo: 5, maxAmmo: 5, fireRate: 1500, reloadTime: 2500 },
  { name: 'Rocket', damage: 75, ammo: 3, maxAmmo: 3, fireRate: 2000, reloadTime: 3000 },
  { name: 'Plasma', damage: 20, ammo: 25, maxAmmo: 25, fireRate: 150, reloadTime: 1700 },
  { name: 'Laser', damage: 30, ammo: 15, maxAmmo: 15, fireRate: 250, reloadTime: 1900 },
  { name: 'Revolver', damage: 35, ammo: 6, maxAmmo: 6, fireRate: 600, reloadTime: 2100 },
  { name: 'Railgun', damage: 100, ammo: 1, maxAmmo: 1, fireRate: 3000, reloadTime: 4000 }
];