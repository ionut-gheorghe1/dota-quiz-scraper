export interface Hero extends BaseHero {
  quote: string;
  lore: string;
  shortDescription: string;
  description: string;
  img2Liquipedia: string;
  img1: string;
  img2: string;
  responses: string[];
  responsesLiquipedia: string[];
  stats: string[];
  roles: string[];
  adjectives: string[];
  damageAudioLiquipedia: string;
  damageAudio: string;
}

export interface BaseHero {
  name: string;
  img1Liquipedia: string;
  category: string;
  url: string;
}

export interface HeroDetail {
  name: string;
  hp: string;
  mp: string;
  armor: string;
  magicResist: string;
  damage: string;
  projectileSpeed: string;
  attackRange: string;
  attackSpeed: string;
  animation: string;
  moveSpeed: string;
  turnRate: string;
  collisionSize: string;
  boundRadius: string;
  visionRange: string;
}
