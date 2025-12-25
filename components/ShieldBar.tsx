import React from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Progress } from '../components/ui/progress';

interface ShieldBarProps {
  shield: number;
}

export const ShieldBar: React.FC<ShieldBarProps> = ({ shield }) => {
  return (
    <Card className="bg-slate-800 bg-opacity-90 backdrop-blur-md border-slate-700">
      <CardContent className="p-3">
        <div className="flex items-center space-x-3">
          <span className="text-cyan-400 font-semibold text-sm">SH</span>
          <Progress 
            value={shield} 
            className="w-32 h-2"
            indicatorClassName="bg-cyan-500"
          />
          <span className="text-slate-300 text-sm font-mono">{shield}</span>
        </div>
      </CardContent>
    </Card>
  );
};