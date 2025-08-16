"use client";

import { Home, CheckSquare, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BottomPanelProps {
  onShopClick: () => void;
  onQuestsClick: () => void;
  onSettingsClick: () => void;
}

const BottomPanel: React.FC<BottomPanelProps> = ({ onShopClick, onQuestsClick, onSettingsClick }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-10 flex justify-center">
      <div className="flex gap-4 p-2 bg-card/80 backdrop-blur-sm rounded-xl border-2 border-black shadow-[4px_4px_0px_#000]">
        <Button variant="ghost" size="icon" className="w-16 h-16" onClick={onShopClick}>
          <Home className="w-10 h-10" />
          <span className="sr-only">Магазин</span>
        </Button>
        <Button variant="ghost" size="icon" className="w-16 h-16" onClick={onQuestsClick}>
          <CheckSquare className="w-10 h-10" />
          <span className="sr-only">Задания</span>
        </Button>
        <Button variant="ghost" size="icon" className="w-16 h-16" onClick={onSettingsClick}>
          <Settings className="w-10 h-10" />
          <span className="sr-only">Настройки</span>
        </Button>
      </div>
    </div>
  );
};

export default BottomPanel;
