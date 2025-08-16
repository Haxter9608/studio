"use client";

import { createContext, useContext, useReducer, useEffect } from 'react';
import type { GameState, Quest, BuildingType } from '@/lib/types';
import { QUESTS_DATA, BUILDING_DATA } from '@/lib/constants';
import { useToast } from "@/hooks/use-toast"

const ENERGY_REGEN_RATE = 1; // 1 energy
const ENERGY_REGEN_INTERVAL = 10000; // every 10 seconds
const COIN_SPAWN_INTERVAL = 4000; // every 3-5 seconds (avg 4)
const MAX_COINS = 15;
const COIN_COLLECT_ENERGY_COST = 5;
const SAVE_KEY = 'southParkCityClicker_gameState';

const initialState: GameState = {
  coins: 100,
  energy: 100,
  maxEnergy: 100,
  buildings: [],
  quests: [],
  stats: {
    totalCoinsCollected: 0,
    buildingsBuilt: {},
  },
  coinsToDraw: [],
  animations: [],
};

type Action =
  | { type: 'LOAD_STATE'; payload: GameState }
  | { type: 'REGEN_ENERGY' }
  | { type: 'SPAWN_COIN' }
  | { type: 'COLLECT_COIN'; coinId: number }
  | { type: 'ADD_BUILDING'; buildingType: BuildingType; position: { x: number; y: number } }
  | { type: 'UPDATE_QUESTS' }
  | { type: 'CLAIM_QUEST_REWARD'; questId: string }
  | { type: 'RESET_GAME' }
  | { type: 'REMOVE_ANIMATION'; id: number };

const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...action.payload, quests: syncQuests(action.payload.quests, action.payload.stats) };
    case 'REGEN_ENERGY':
      return {
        ...state,
        energy: Math.min(state.maxEnergy, state.energy + ENERGY_REGEN_RATE),
      };
    case 'SPAWN_COIN': {
      if (state.coinsToDraw.length >= MAX_COINS) return state;
      const newCoin = {
        id: Date.now(),
        // Spawn on roads (simple logic for now)
        x: Math.random() * (window.innerWidth - 30) + 15,
        y: (Math.random() > 0.5 ? 0.2 : 0.8) * window.innerHeight,
        creationTime: Date.now(),
      };
      return { ...state, coinsToDraw: [...state.coinsToDraw, newCoin] };
    }
    case 'COLLECT_COIN': {
      if (state.energy < COIN_COLLECT_ENERGY_COST) {
        return state;
      }
      const coin = state.coinsToDraw.find(c => c.id === action.coinId);
      if (!coin) return state;

      const amount = Math.floor(Math.random() * 3) + 1;
      const newCoins = state.coins + amount;
      const newEnergy = state.energy - COIN_COLLECT_ENERGY_COST;
      const newTotalCollected = state.stats.totalCoinsCollected + amount;
      const newAnimations = [...state.animations, { id: Date.now(), text: `+${amount}`, x: coin.x, y: coin.y, startTime: Date.now() }];

      const newState = {
        ...state,
        coins: newCoins,
        energy: newEnergy,
        stats: { ...state.stats, totalCoinsCollected: newTotalCollected },
        coinsToDraw: state.coinsToDraw.filter(c => c.id !== action.coinId),
        animations: newAnimations,
      };
      return { ...newState, quests: syncQuests(newState.quests, newState.stats) };
    }
    case 'ADD_BUILDING': {
      const buildingInfo = BUILDING_DATA[action.buildingType];
      if (state.coins < buildingInfo.price) return state;

      const newBuilding = {
        id: Date.now(),
        type: action.buildingType,
        x: action.position.x,
        y: action.position.y,
        placedTime: Date.now(),
      };
      
      const newBuildingsBuilt = {
        ...state.stats.buildingsBuilt,
        [action.buildingType]: (state.stats.buildingsBuilt[action.buildingType] || 0) + 1,
      };

      const newState = {
        ...state,
        coins: state.coins - buildingInfo.price,
        buildings: [...state.buildings, newBuilding],
        stats: { ...state.stats, buildingsBuilt: newBuildingsBuilt },
      };
      return { ...newState, quests: syncQuests(newState.quests, newState.stats) };
    }
    case 'CLAIM_QUEST_REWARD': {
        const quest = state.quests.find(q => q.id === action.questId);
        if (!quest || !quest.completed || quest.claimed) return state;

        return {
            ...state,
            coins: state.coins + quest.reward,
            quests: state.quests.map(q => q.id === action.questId ? {...q, claimed: true} : q)
        }
    }
    case 'RESET_GAME':
      localStorage.removeItem(SAVE_KEY);
      return {...initialState, quests: syncQuests([], initialState.stats)};
    case 'REMOVE_ANIMATION':
        return {
            ...state,
            animations: state.animations.filter(a => a.id !== action.id),
        };
    default:
      return state;
  }
};

const syncQuests = (currentQuests: Quest[], stats: GameState['stats']): Quest[] => {
    return QUESTS_DATA.map(data => {
        const existingQuest = currentQuests.find(q => q.id === data.id);
        if (existingQuest?.claimed) return existingQuest;

        let progress = 0;
        if (data.type === 'COLLECT_COINS') {
            progress = stats.totalCoinsCollected;
        } else if (data.type === 'BUILD_BUILDINGS' && data.buildingType) {
            progress = stats.buildingsBuilt[data.buildingType] || 0;
        }

        const completed = progress >= data.goal;

        return {
            ...data,
            progress: Math.min(progress, data.goal),
            completed,
            claimed: existingQuest?.claimed || false,
        };
    });
};


const GameStateContext = createContext<{ gameState: GameState; dispatch: React.Dispatch<Action>; }>({
    gameState: initialState,
    dispatch: () => null
});

export const GameStateProvider = ({ children }: { children: React.ReactNode }) => {
    const [gameState, dispatch] = useReducer(gameReducer, initialState);
    const { toast } = useToast();

    // Load state from localStorage on mount
    useEffect(() => {
        const savedState = localStorage.getItem(SAVE_KEY);
        if (savedState) {
            try {
                const parsedState = JSON.parse(savedState);
                dispatch({ type: 'LOAD_STATE', payload: parsedState });
            } catch (e) {
                console.error("Failed to parse saved game state", e);
                dispatch({type: 'RESET_GAME'});
            }
        } else {
            dispatch({type: 'RESET_GAME'});
        }
    }, []);

    // Save state to localStorage on change
    useEffect(() => {
        localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
    }, [gameState]);

    // Game loop for energy
    useEffect(() => {
        const energyTimer = setInterval(() => {
            dispatch({ type: 'REGEN_ENERGY' });
        }, ENERGY_REGEN_INTERVAL);
        return () => clearInterval(energyTimer);
    }, []);

    // Game loop for coin spawning
    useEffect(() => {
        const coinTimer = setInterval(() => {
            dispatch({ type: 'SPAWN_COIN' });
        }, COIN_SPAWN_INTERVAL + (Math.random() * 2000 - 1000));
        return () => clearInterval(coinTimer);
    }, []);

    // Custom dispatch to handle toasts
    const dispatchWithToast: React.Dispatch<Action> = (action) => {
      const currentState = gameState;
      if (action.type === 'COLLECT_COIN') {
        if(currentState.energy < COIN_COLLECT_ENERGY_COST) {
          toast({
            title: "Ой, всё!",
            description: "Недостаточно энергии для сбора монетки.",
            variant: "destructive",
          })
          return;
        }
      }
      if (action.type === 'ADD_BUILDING') {
         const buildingInfo = BUILDING_DATA[action.buildingType];
         if(currentState.coins < buildingInfo.price) {
           toast({
            title: "Broke Ass",
            description: `Не хватает ${buildingInfo.price - currentState.coins} монет.`,
            variant: "destructive",
          })
          return;
         }
      }
      dispatch(action);
    };

    return (
        <GameStateContext.Provider value={{ gameState, dispatch: dispatchWithToast }}>
            {children}
        </GameStateContext.Provider>
    );
};

export const useGameLogic = () => useContext(GameStateContext);
