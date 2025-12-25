import React from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Progress } from '../components/ui/progress';

interface HealthBarProps {
  health: number;
}

export const HealthBar: React.FC<HealthBarProps> = ({ health }) => {
  const healthColor = health > 60 ? 'bg-green-500' : health > 30 ? 'bg-yellow-500' : 'bg-red-500';
  
  return (
    <Card className="bg-slate-800 bg-opacity-90 backdrop-blur-md border-slate-700">
      <CardContent className="p-3">
        <div className="flex items-center space-x-3">
          <span className="text-red-400 font-semibold text-sm">HP</span>
          <Progress 
            value={health} 
            className="w-32 h-2"
            indicatorClassName={healthColor}
          />
          <span className="text-slate-300 text-sm font-mono">{health}</span>
        </div>
      </CardContent>
    </Card>
  );
};