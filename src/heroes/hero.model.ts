export interface Hero extends BaseHero {
  lore: string;
  shortDescription: string;
  description: string;
  img2Liquipedia: string;
  img1: string;
  img2: string;
  responses: string[];
  responsesLiquipedia: string[];
  stats: string[],
  roles: string[],
  adjectives: string[],
}

export interface BaseHero {
  name: string;
  img1Liquipedia: string;
  category: string;
  url: string;
}

export interface HeroStatDetails {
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