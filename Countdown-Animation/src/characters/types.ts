import characterData from '../data/character-assets.json';

export type CharacterId = 'protagonist' | 'target' | 'extra-a' | 'extra-b' | 'extra-c';

export type CharacterProportions = {
  readonly headRadius: number;
  readonly headY: number;
  readonly neckY: number;
  readonly shoulderX: number;
  readonly shoulderY: number;
  readonly torsoY: number;
  readonly torsoRadius: number;
  readonly torsoLength: number;
  readonly armLength: number;
  readonly legX: number;
  readonly legY: number;
  readonly legLength: number;
};

export type CharacterAsset = {
  readonly id: CharacterId;
  readonly role: string;
  readonly height: number;
  readonly build: number;
  readonly skinColor: string;
  readonly hairColor: string;
  readonly topColor: string;
  readonly bottomColor: string;
  readonly accentColor: string;
  readonly hair: 'short' | 'shoulder' | 'cap' | 'hood';
  readonly outfit: 'coat' | 'longcoat' | 'jacket' | 'hoodie';
  readonly accessory: 'none' | 'bag' | 'backpack' | 'scarf';
  readonly performanceProfile: 'protagonist' | 'pedestrian';
  readonly blinkCycle: number | null;
  readonly blinkOffset: number;
  readonly proportions: CharacterProportions;
};

export const CHARACTER_ASSETS = characterData.characters as unknown as readonly CharacterAsset[];

export const getCharacterAsset = (id: CharacterId): CharacterAsset => {
  const found = CHARACTER_ASSETS.find((asset) => asset.id === id);
  if (!found) {
    throw new Error(`unknown character asset: ${id}`);
  }
  return found;
};

/** 表演层输出的关节量；渲染层只消费这些值，不自己读 frame 做二次动画。 */
export type CharacterMotion = {
  readonly rootY: number;
  readonly chestPitch: number;
  readonly headYaw: number;
  readonly headPitch: number;
  readonly eyeShift: number;
  readonly blink: number;
  readonly armL: number;
  readonly armR: number;
  readonly legL: number;
  readonly legR: number;
};

export type GaitSpec = {
  readonly stepPhase: number;
  readonly cadence: number;
};
