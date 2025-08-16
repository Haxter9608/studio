
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Star } from 'lucide-react';

interface StatsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  rating: number;
}

const StatsDialog: React.FC<StatsDialogProps> = ({ isOpen, onOpenChange, rating }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="font-body bg-[#2D2D7D] text-white border-4 border-blue-300">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Статистика</DialogTitle>
          <DialogDescription className="text-blue-200">
            Ваши игровые достижения.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
           <div className="flex items-center justify-between p-4 border-2 border-blue-300 rounded-lg bg-slate-600">
                <div className='flex items-center gap-3'>
                    <Star className="w-10 h-10 text-orange-400 fill-orange-400" />
                    <span className="text-xl font-bold">Рейтинг</span>
                </div>
                <span className="text-2xl font-bold text-white">{rating}</span>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StatsDialog;
