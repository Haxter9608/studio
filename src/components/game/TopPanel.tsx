
"use client";

import { DollarSign, Star, Zap } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface TopPanelProps {
  coins: number;
  rating: number;
  energy: number;
  maxEnergy: number;
}

const TopPanel: React.FC<TopPanelProps> = ({ coins, rating, energy, maxEnergy }) => {
  return (
    <div className="fixed top-0 left-0 right-0 p-4 z-10">
      <div className="container mx-auto max-w-4xl">
        <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 p-2 bg-[#2D2D7D] border-4 border-blue-300 rounded-lg">
                <Star className="w-8 h-8 text-orange-400 fill-orange-400" />
                <span className="text-2xl font-bold text-white">{rating}</span>
            </div>
            
            <div className="flex items-center gap-2 p-2 bg-[#2D2D7D] border-4 border-blue-300 rounded-lg">
                <Zap className="w-8 h-8 text-yellow-400 fill-yellow-400" />
                <div className="w-full bg-slate-600 rounded-full h-6 border-2 border-blue-300 overflow-hidden">
                    <div className="bg-yellow-500 h-full rounded-full" style={{ width: `${(energy / maxEnergy) * 100}%` }}></div>
                </div>
                 <span className="text-xl font-bold text-white pr-2">{Math.floor(energy)}/{maxEnergy}</span>
            </div>

            <div className="col-span-2 flex items-center justify-between p-2 bg-[#2D2D7D] border-4 border-blue-300 rounded-lg">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center font-bold text-lg text-yellow-800">
                        $
                    </div>
                    <span className="text-2xl font-bold text-white">{Math.floor(coins)}</span>
                </div>
                <span className="text-xl font-bold text-white pr-2">+</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TopPanel;
