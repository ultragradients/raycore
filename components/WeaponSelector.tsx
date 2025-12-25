import React from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Weapon } from '../lib/weapons';
import { Zap, Target, Shield, Sword } from 'lucide-react';

interface WeaponSelectorProps {
  weapons: Weapon[];
  currentWeapon: number;
  onWeaponChange: (index: number) => void;
}

const weaponIcons = [
  Target, Zap, Sword, Shield, Target, Zap, Sword, Shield, Target, Zap
];

export const WeaponSelector: React.FC<WeaponSelectorProps> = ({
  weapons,
  currentWeapon,
  onWeaponChange
}) => {
  const currentWeaponData = weapons[currentWeapon];
  const Icon = weaponIcons[currentWeapon];
  
  return (
    <Card className="bg-slate-800 bg-opacity-90 backdrop-blur-md border-slate-700">
      <CardContent className="p-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Icon className="w-6 h-6 text-purple-400" />
            <span className="text-slate-200 font-semibold">{currentWeaponData.name}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-slate-300 border-slate-600">
              {currentWeaponData.ammo}/{currentWeaponData.maxAmmo}
            </Badge>
            <Badge variant="outline" className="text-orange-400 border-orange-600">
              {currentWeaponData.damage} DMG
            </Badge>
          </div>
        </div>
        
        <div className="flex space-x-1 mt-3">
          {weapons.slice(0, 5).map((weapon, index) => (
            <button
              key={index}
              onClick={() => onWeaponChange(index)}
              className={`w-8 h-8 rounded flex items-center justify-center transition-all ${
                index === currentWeapon 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};