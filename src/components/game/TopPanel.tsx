"use client";

import { DollarSign, Zap } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';

interface TopPanelProps {
  coins: number;
  energy: number;
  maxEnergy: number;
}

const TopPanel: React.FC<TopPanelProps> = ({ coins, energy, maxEnergy }) => {
  return (
    <div className="fixed top-0 left-0 right-0 p-4 z-10">
      <div className="container mx-auto max-w-4xl">
        <div className="grid grid-cols-2 gap-4">
          <Card className="font-headline border-2 border-black shadow-[4px_4px_0px_#000]">
            <CardContent className="p-3 flex items-center justify-center sm:justify-start gap-3">
              <DollarSign className="w-8 h-8 text-primary-foreground fill-primary" />
              <span className="text-2xl sm:text-3xl font-bold">{Math.floor(coins)}</span>
            </CardContent>
          </Card>
          
          <Card className="font-headline border-2 border-black shadow-[4px_4px_0px_#000]">
            <CardContent className="p-3 flex items-center gap-3">
                <Zap className="w-8 h-8 text-green-400 fill-green-500" />
                <div className="w-full">
                    <Progress value={(energy / maxEnergy) * 100} className="h-4 border-2 border-black" />
                    <div className="text-center text-sm font-bold mt-1">{Math.floor(energy)} / {maxEnergy}</div>
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TopPanel;
