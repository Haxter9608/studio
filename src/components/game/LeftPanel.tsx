
"use client";

import { CheckSquare, Settings2, BarChart, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LeftPanelProps {
  onQuestsClick: () => void;
  onSettingsClick: () => void;
  onStatsClick: () => void;
}

const LeftPanel: React.FC<LeftPanelProps> = ({ onQuestsClick, onSettingsClick, onStatsClick }) => {
  return (
    <div className="fixed top-1/2 -translate-y-1/2 left-4 z-10">
      <div className="flex flex-col gap-3">
         <Button variant="ghost" size="icon" className="w-16 h-16 bg-[#2D2D7D] hover:bg-[#2D2D7D]/90 border-4 border-blue-300 rounded-xl">
          <Search className="w-10 h-10 text-white" />
          <span className="sr-only">Поиск</span>
        </Button>
         <Button variant="ghost" size="icon" className="w-16 h-16 bg-[#2D2D7D] hover:bg-[#2D2D7D]/90 border-4 border-blue-300 rounded-xl" onClick={onStatsClick}>
          <BarChart className="w-10 h-10 text-white" />
          <span className="sr-only">Статистика</span>
        </Button>
        <Button variant="ghost" size="icon" className="w-16 h-16 bg-[#2D2D7D] hover:bg-[#2D2D7D]/90 border-4 border-blue-300 rounded-xl" onClick={onQuestsClick}>
          <CheckSquare className="w-10 h-10 text-white" />
          <span className="sr-only">Задания</span>
        </Button>
        <Button variant="ghost" size="icon" className="w-16 h-16 bg-[#2D2D7D] hover:bg-[#2D2D7D]/90 border-4 border-blue-300 rounded-xl" onClick={onSettingsClick}>
          <Settings2 className="w-10 h-10 text-white" />
          <span className="sr-only">Настройки</span>
        </Button>
      </div>
    </div>
  );
};

export default LeftPanel;
