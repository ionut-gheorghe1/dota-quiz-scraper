import { Hero } from '@prisma/client';
import { BASE_URL } from '../constants';
import { fetchHeroAbilities } from './helper';
import { delay } from '../common-helper';

export async function getAbilities(heroes: Hero[]) {
  const abilitiesList = [];

  for (const hero of heroes.slice(0, 3)) {
    const modifiedName = hero.name.split(' ').join('_');
    const url = `${BASE_URL}/dota2/${modifiedName}`;
    console.log(url);
    const abilities = await fetchHeroAbilities(url);
    await delay(3333);
    const withIds = abilities.map((ability) => ({ ...ability, heroId: hero.id }));
    abilitiesList.push(...withIds);
  }
  return abilitiesList;
}
