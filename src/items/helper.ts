import { BASE_URL } from "../constants";
import { Item } from "./item.model";

export function getTrueUrl(src: string): string {
  return src.startsWith("http") ? src : `${BASE_URL}${src}`;
}

export function splitNameAndGold(nameAndGold: string): { name: string; gold: number } {
  const split = nameAndGold.split("(");
  return { name: split[0].trim(), gold: +split[1].split(")")[0] };
}

export async function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function mapToModel(item: Item): { fixed: Item; errors: string[] } {
  const errors = [];
  for(const key of Object.keys(item)) {
    if(item[key as keyof Item] == null) {
      errors.push(`Missing field: ${key} for item: ${item.name}`);
    }
  }

  const fixed = {
    name: item.name || '',
    img1Liquipedia: item.img1Liquipedia || '',
    category: item.category || '',
    url: item.url || '',
    cost: item.cost || 0,
    lore: item.lore || '',
    img2Liquipedia: item.img2Liquipedia || '',
    img1: item.img1 || '',
    img2: item.img2 || '',
  };
  
  return { fixed, errors };
}
