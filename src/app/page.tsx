
"use client";

import React, { useState, useEffect } from 'react';
import { GameStateProvider, useGameLogic } from '@/hooks/useGameLogic';
import GameCanvas from '@/components/game/GameCanvas';
import TopPanel from '@/components/game/TopPanel';
import LeftPanel from '@/components/game/LeftPanel';
import BuildingShopDialog from '@/components/game/BuildingShopDialog';
import DailyQuestsDialog from '@/components/game/DailyQuestsDialog';
import SettingsDialog from '@/components/game/SettingsDialog';
import StatsDialog from '@/components/game/StatsDialog';
import { BuildingType } from '@/lib/types';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Game = () => {
  const { gameState, dispatch } = useGameLogic();
  const [shopOpen, setShopOpen] = useState(false);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [placingBuilding, setPlacingBuilding] = useState<BuildingType | null>(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor('#3B82F6'); // Blue color from the image's UI
    }
  }, []);

  const handlePlaceBuilding = (x: number, y: number) => {
    if (placingBuilding) {
      dispatch({ type: 'ADD_BUILDING', buildingType: placingBuilding, position: { x, y } });
      setPlacingBuilding(null);
    }
  };

  const handleCoinClick = (coinId: number) => {
    dispatch({ type: 'COLLECT_COIN', coinId });
  };
  
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-background font-body">
      <TopPanel coins={gameState.coins} energy={gameState.energy} maxEnergy={gameState.maxEnergy} />
      <GameCanvas
        buildings={gameState.buildings}
        coins={gameState.coinsToDraw}
        placingBuilding={placingBuilding}
        onPlaceBuilding={handlePlaceBuilding}
        onCoinClick={handleCoinClick}
        animations={gameState.animations}
        dispatch={dispatch}
      />
      <LeftPanel
        onQuestsClick={() => setQuestsOpen(true)}
        onSettingsClick={() => setSettingsOpen(true)}
        onStatsClick={() => setStatsOpen(true)}
      />

      <div className="fixed bottom-4 right-4 z-10">
         <Button variant="default" size="icon" className="w-20 h-20 bg-[#2D2D7D] hover:bg-[#2D2D7D]/90 border-4 border-blue-300 rounded-xl" onClick={() => setShopOpen(true)}>
            <ShoppingCart className="w-12 h-12 text-white" />
            <span className="sr-only">Магазин</span>
        </Button>
      </div>

      <BuildingShopDialog
        isOpen={shopOpen}
        onOpenChange={setShopOpen}
        coins={gameState.coins}
        onPurchase={(buildingType) => {
          setPlacingBuilding(buildingType);
          setShopOpen(false);
        }}
      />

      <DailyQuestsDialog
        isOpen={questsOpen}
        onOpenChange={setQuestsOpen}
        quests={gameState.quests}
        onClaimReward={(questId) => dispatch({ type: 'CLAIM_QUEST_REWARD', questId })}
      />

      <SettingsDialog
        isOpen={settingsOpen}
        onOpenChange={setSettingsOpen}
        onReset={() => dispatch({ type: 'RESET_GAME' })}
      />
      
      <StatsDialog
        isOpen={statsOpen}
        onOpenChange={setStatsOpen}
        rating={gameState.stats.totalCoinsCollected}
      />
    </main>
  );
};

export default function Home() {
    return (
        <GameStateProvider>
            <Game/>
        </GameStateProvider>
    )
}
