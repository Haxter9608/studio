
"use client";

import { createContext, useContext, useReducer, useEffect } from 'react';
import type { GameState, Quest, BuildingType } from '@/lib/types';
import { QUESTS_DATA, BUILDING_DATA } from '@/lib/constants';
import { useToast } from "@/hooks/use-toast"

const RATING_REGEN_RATE = 1; // 1 rating point
const RATING_REGEN_INTERVAL = 5000; // every 5 seconds
const COIN_SPAWN_INTERVAL = 4000;
const MAX_COINS = 15;
const COIN_COLLECT_RATING_COST = 5;
const SAVE_KEY = 'southParkCityClicker_gameState';

const initialState: GameState = {
  coins: 100,
  rating: 100,
  maxRating: 100,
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
  | { type: 'REGEN_RATING' }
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
      // Reset coinsToDraw and animations on load, they are transient
      return { ...action.payload, coinsToDraw: [], animations: [], quests: syncQuests(action.payload.quests, action.payload.stats) };
    case 'REGEN_RATING':
      return {
        ...state,
        rating: Math.min(state.maxRating, state.rating + RATING_REGEN_RATE),
      };
    case 'SPAWN_COIN': {
      if (state.coinsToDraw.length >= MAX_COINS) return state;
      
      // Simple spawning logic for now
      const x = Math.random() * (window.innerWidth - 60) + 30;
      const y = Math.random() * (window.innerHeight - 60) + 30;
      
      // We will re-use the isonroad logic from canvas, but it's not ideal.
      // A better solution would be to have a shared grid logic.
      const CELL_SIZE = 75;
      const isoX = (x / (CELL_SIZE * 2)) + (y / CELL_SIZE);
      const isoY = (y / CELL_SIZE) - (x / (CELL_SIZE * 2));
      const col = Math.round(isoX);
      const row = Math.round(isoY);
      
      // Don't spawn on roads
      if (col % 2 === 0 || row % 2 === 0) {
        return state;
      }
      
      const newCoin = {
        id: Date.now(),
        x,
        y,
        creationTime: Date.now(),
      };
      return { ...state, coinsToDraw: [...state.coinsToDraw, newCoin] };
    }
    case 'COLLECT_COIN': {
      if (state.rating < COIN_COLLECT_RATING_COST) {
        return state;
      }
      const coin = state.coinsToDraw.find(c => c.id === action.coinId);
      if (!coin) return state;

      const amount = Math.floor(Math.random() * 5) + 1;
      const newCoins = state.coins + amount;
      const newRating = state.rating - COIN_COLLECT_RATING_COST;
      const newTotalCollected = state.stats.totalCoinsCollected + amount;
      const newAnimations = [...state.animations, { id: Date.now(), text: `+${amount}`, x: coin.x, y: coin.y, startTime: Date.now() }];

      const newState = {
        ...state,
        coins: newCoins,
        rating: newRating,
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
      };
      
      const newBuildingsBuilt = {
        ...state.stats.buildingsBuilt,
        [action.buildingType]: (state.stats.buildingsBuilt[action.buildingType] || 0) + 1,
      };
      
      const newMaxRating = state.maxRating + (buildingInfo.ratingBoost || 0);

      const newState = {
        ...state,
        coins: state.coins - buildingInfo.price,
        buildings: [...state.buildings, newBuilding],
        stats: { ...state.stats, buildingsBuilt: newBuildingsBuilt },
        maxRating: newMaxRating,
        rating: state.rating + (buildingInfo.ratingBoost || 0) // Also add current rating
      };
      return { ...newState, quests: syncQuests(newState.quests, newState.stats) };
    }
    case 'CLAIM_QUEST_REWARD': {
        const quest = state.quests.find(q => q.id === action.questId);
        if (!quest || !quest.completed || !quest.claimed) return state;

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

    // Game loop for rating
    useEffect(() => {
        const ratingTimer = setInterval(() => {
            dispatch({ type: 'REGEN_RATING' });
        }, RATING_REGEN_INTERVAL);
        return () => clearInterval(ratingTimer);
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
        if(currentState.rating < COIN_COLLECT_RATING_COST) {
          toast({
            title: "Рейтинг слишком низкий!",
            description: "Недостаточно рейтинга для сбора монетки.",
            variant: "destructive",
          })
          return;
        }
      }
      if (action.type === 'ADD_BUILDING') {
         const buildingInfo = BUILDING_DATA[action.buildingType];
         if(currentState.coins < buildingInfo.price) {
           toast({
            title: "Недостаточно средств",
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

    