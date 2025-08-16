
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Quest } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { DollarSign, Check } from 'lucide-react';

interface DailyQuestsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  quests: Quest[];
  onClaimReward: (questId: string) => void;
}

const DailyQuestsDialog: React.FC<DailyQuestsDialogProps> = ({ isOpen, onOpenChange, quests, onClaimReward }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
       <DialogContent className="font-body bg-[#2D2D7D] text-white border-4 border-blue-300">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Задания</DialogTitle>
          <DialogDescription className="text-blue-200">
            Выполняй задания и получай награды.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto p-1">
          {quests.map((quest) => (
            <div key={quest.id} className="p-4 border-2 border-blue-300 rounded-lg bg-slate-600">
              <p className="font-bold text-lg">{quest.description}</p>
              <div className="flex items-center gap-4 my-2">
                <Progress value={(quest.progress / quest.goal) * 100} className="h-4 border border-blue-200 bg-slate-500" />
                <span className="text-sm font-bold">{quest.progress}/{quest.goal}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="flex items-center gap-1 font-bold">
                    Награда: 
                    <DollarSign className="w-5 h-5 text-yellow-400" />
                    {quest.reward}
                </div>
                <Button 
                    size="sm"
                    className="font-headline border-2 border-blue-300 shadow-[2px_2px_0px_#87CEEB] active:shadow-none active:translate-x-0.5 active:translate-y-0.5"
                    disabled={!quest.completed || quest.claimed}
                    onClick={() => onClaimReward(quest.id)}
                >
                    {quest.claimed ? <><Check className="mr-2 h-4 w-4" />Получено</> : 'Забрать'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DailyQuestsDialog;
