export interface Item extends BaseItem {
  lore: string;
  img2: string;
}

export interface BaseItem {
  name: string;
  img1: string;
  category: string;
  url: string;
  cost: number;
}