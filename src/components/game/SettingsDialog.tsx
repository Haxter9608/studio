
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from '@/components/ui/button';

interface SettingsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onReset: () => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ isOpen, onOpenChange, onReset }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="font-body bg-[#2D2D7D] text-white border-4 border-blue-300">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Настройки</DialogTitle>
          <DialogDescription className="text-blue-200">
            Здесь можно всё сломать. Или починить.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
            <p className="mb-2 font-bold">Сбросить прогресс</p>
            <p className="text-sm text-blue-200 mb-4">
                Это действие удалит все ваши монеты, здания и прогресс заданий.
            </p>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full font-headline border-2 border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-0.5 active:translate-y-0.5">Сбросить игру</Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="font-body bg-[#2D2D7D] text-white border-4 border-blue-300">
                    <AlertDialogHeader>
                    <AlertDialogTitle className="font-headline">Вы уверены?</AlertDialogTitle>
                    <AlertDialogDescription className="text-blue-200">
                        Это действие нельзя отменить. Вы точно хотите всё удалить?
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel className="font-headline border-2 border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-0.5 active:translate-y-0.5">Отмена</AlertDialogCancel>
                    <AlertDialogAction onClick={() => {onReset(); onOpenChange(false);}} className="font-headline border-2 border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-0.5 active:translate-y-0.5">Да, я хочу начать заново</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
