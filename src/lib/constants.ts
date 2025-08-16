import type { BuildingData, QuestData } from './types';

export const BUILDING_DATA: Record<string, BuildingData> = {
  house: {
    name: "Kenny's House",
    price: 50,
    width: 80,
    height: 70,
    color: '#A0522D',
  },
  hospital: {
    name: "Hell's Pass Hospital",
    price: 250,
    width: 120,
    height: 90,
    color: '#F0E68C',
  },
  school: {
    name: "South Park Elementary",
    price: 500,
    width: 150,
    height: 100,
    color: '#B22222',
  },
};

export const QUESTS_DATA: QuestData[] = [
  {
    id: 'collect_20_coins',
    description: 'Собери 20 монет',
    type: 'COLLECT_COINS',
    goal: 20,
    reward: 50,
  },
  {
    id: 'build_2_houses',
    description: 'Построй 2 дома',
    type: 'BUILD_BUILDINGS',
    buildingType: 'house',
    goal: 2,
    reward: 100,
  },
  {
    id: 'collect_100_coins',
    description: 'Собери 100 монет',
    type: 'COLLECT_COINS',
    goal: 100,
    reward: 200,
  },
    {
    id: 'build_1_school',
    description: 'Построй 1 школу',
    type: 'BUILD_BUILDINGS',
    buildingType: 'school',
    goal: 1,
    reward: 300,
  },
];
