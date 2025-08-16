
import type { BuildingData, QuestData } from './types';

export const BUILDING_DATA: Record<string, BuildingData> = {
  house: {
    name: "Дом",
    price: 50,
    width: 90,
    height: 60,
    roofHeight: 30,
    color: '#E6BF83', // yellow
    roofColor: '#6B4F3A', // dark brown
    energyBoost: 10,
    type: 'house'
  },
  hospital: {
    name: "Больница",
    price: 300,
    width: 120,
    height: 80,
    roofHeight: 0, // flat roof
    color: '#F0F0F0', // white
    roofColor: '#C0C0C0', // silver grey
    energyBoost: 50,
    type: 'hospital'
  },
  school: {
    name: "T&P",
    price: 600,
    width: 110,
    height: 90,
    roofHeight: 40,
    color: '#4A6EAA', // blue
    roofColor: '#A52A2A', // darker red (brownish)
    energyBoost: 100,
    type: 'school'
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
    description: 'Построй 1 T&P',
    type: 'BUILD_BUILDINGS',
    buildingType: 'school',
    goal: 1,
    reward: 300,
  },
];
