export interface Hero extends BaseHero {
  lore: string;
  img2Liquipedia: string;
  img1: string;
  img2: string;
  responses: string[];
  responsesLiquipedia: string[];
}

export interface BaseHero {
  name: string;
  img1Liquipedia: string;
  category: string;
}
