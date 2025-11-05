export interface Item extends BaseItem {
  lore: string;
  img2Liquipedia: string;
  img1: string;
  img2: string;
}

export interface BaseItem {
  name: string;
  img1Liquipedia: string;
  category: string;
  url: string;
  cost: number;
}