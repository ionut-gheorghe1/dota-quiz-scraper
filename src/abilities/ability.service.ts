import { Hero } from '@prisma/client';
import { BASE_URL } from '../constants';
import { fetchHeroAbilities } from './helper';
import { delay, getBuffer } from '../common-helper';
import { prisma } from '../lib/prisma';
import supabase from '../supabase';
import { type Ability } from './ability.model';

export async function fetchData(heroes: Pick<Hero, 'id' | 'name'>[]): Promise<(Ability & { heroId: number })[]> {
  const abilitiesList = [];

  for (const hero of heroes) {
    const modifiedName = hero.name.split(' ').join('_');
    const url = `${BASE_URL}/dota2/${modifiedName}`;
    const abilities = await fetchHeroAbilities(url);

    const withIds = abilities.map((ability) => ({ ...ability, heroId: hero.id }));
    abilitiesList.push(...withIds);
    console.log(`Fetched abilities for: ${hero.name}`);
    await delay();
  }

  return abilitiesList;
}

async function saveData(heroes: Pick<Hero, 'id' | 'name'>[]): Promise<string[]> {
  const logs: string[] = [];
  try {
    const abilities = await fetchData(heroes);

    await prisma.ability.deleteMany({
      where: { name: { in: abilities.map((ability) => ability.name) } },
    });
    await prisma.ability.createMany({ data: abilities });
    await prisma.$disconnect();
  } catch (error) {
    console.error(`Failed to save ability data in db`, error);
    logs.push(`Failed to save ability datain db`, JSON.stringify(error));
  }
  return logs;
}

async function uploadData(abilities: Pick<Ability, 'name' | 'imgLiquipedia' | 'spellAudiosLiquipedia'>[]): Promise<string[]> {
  const logs: string[] = [];

  for (const ability of abilities) {
    try {
      const imgBuffer = await getBuffer(ability.imgLiquipedia);

      console.log(`updating media for ${ability.name}`);
      await supabase.storage.from('images').upload(`ability_icons/${ability.name.split(' ').join('_')}_img.png`, imgBuffer, {
        upsert: true,
      });

      for (const [index, response] of ability.spellAudiosLiquipedia.entries()) {
        const audioBuffer = await getBuffer(response);

        await supabase.storage.from('sounds').upload(`ability_sounds/${ability.name.split(' ').join('_')}_sound${index}.mp3`, audioBuffer, {
          upsert: true,
        });
      }

      await delay(1000);
    } catch (error) {
      console.error(`Failed to upload ability media for ${ability.name}:`, error);
      logs.push(`Failed to upload ability images for ${ability.name}: ${JSON.stringify(error)}`);
    }
  }

  return logs;
}

export default { fetchData, saveData, uploadData };
