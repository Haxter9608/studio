
export type BuildingType = 'house' | 'hospital' | 'school';

export interface Building {
  id: number;
  type: BuildingType;
  x: number;
  y: number;
}

export interface BuildingData {
  name: string;
  price: number;
  width: number;
  height: number;
  roofHeight: number;
  color: string;
  roofColor: string;
  ratingBoost?: number;
  type?: string;
}

export interface Coin {
  id: number;
  x: number;
  y: number;
  creationTime: number;
}

export interface Quest {
  id: string;
  description: string;
  type: 'COLLECT_COINS' | 'BUILD_BUILDINGS';
  buildingType?: BuildingType;
  goal: number;
  reward: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
}

export type QuestData = Omit<Quest, 'progress' | 'completed' | 'claimed'>;

export type PopAnimation = {
  id: number;
  text: string;
  x: number;
  y: number;
  startTime: number;
}

export interface GameState {
  coins: number;
  rating: number;
  maxRating: number;
  buildings: Building[];
  quests: Quest[];
  stats: {
    totalCoinsCollected: number;
    buildingsBuilt: { [key in BuildingType]?: number };
  };
  coinsToDraw: Coin[];
  animations: PopAnimation[];
}

    