"use client";

import React, { useState, useEffect } from 'react';
import { GameStateProvider, useGameLogic } from '@/hooks/useGameLogic';
import GameCanvas from '@/components/game/GameCanvas';
import TopPanel from '@/components/game/TopPanel';
import BottomPanel from '@/components/game/BottomPanel';
import BuildingShopDialog from '@/components/game/BuildingShopDialog';
import DailyQuestsDialog from '@/components/game/DailyQuestsDialog';
import SettingsDialog from '@/components/game/SettingsDialog';
import { Building, BuildingType } from '@/lib/types';
import { Toaster } from '@/components/ui/toaster';

const Game = () => {
  const { gameState, dispatch } = useGameLogic();
  const [shopOpen, setShopOpen] = useState(false);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [placingBuilding, setPlacingBuilding] = useState<BuildingType | null>(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor('#FFD700');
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
      <BottomPanel
        onShopClick={() => setShopOpen(true)}
        onQuestsClick={() => setQuestsOpen(true)}
        onSettingsClick={() => setSettingsOpen(true)}
      />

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
        gameState={gameState}
        onClaimReward={(questId) => dispatch({ type: 'CLAIM_QUEST_REWARD', questId })}
      />

      <SettingsDialog
        isOpen={settingsOpen}
        onOpenChange={setSettingsOpen}
        onReset={() => dispatch({ type: 'RESET_GAME' })}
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
