import { prisma } from "../lib/prisma";
import supabase from "../supabase";
import { BaseHero, Hero, HeroDetail } from "./hero.model";
import { delay, getBuffer } from "../common-helper";

import * as cheerioHelper from "./helper";

async function fetchDetailedHeroes(baseHeroes: BaseHero[]) {
  const detailedHeroesLogs = [];
  const detailedHeroes = [];
  const heroStatDetailsList = [];
  for (const baseHero of baseHeroes) {
    console.log(`Fetching details for: ${baseHero.name}`);
    try {
      const { hero, heroStatDetails } = await cheerioHelper.fetchHeroDetails(
        baseHero
      );
      detailedHeroes.push(hero);
      heroStatDetailsList.push(heroStatDetails);
    } catch (error) {
      console.error(`Failed to fetch details for ${baseHero.name}:`, error);
      detailedHeroesLogs.push(
        `Failed to fetch details for ${baseHero.name}: ${JSON.stringify(error)}`
      );
      continue;
    }
    await delay(3333);
  }

  return { detailedHeroes, heroStatDetailsList, detailedHeroesLogs };
}

async function saveHeroes(heroes: Hero[]): Promise<string[]> {
  const logs = [];
  try {
    await prisma.hero.deleteMany({
      where: { name: { in: heroes.map((hero) => hero.name) } },
    });
    await prisma.hero.createMany({ data: heroes });
  } catch (error) {
    console.error("Error saving items to database:", error);
    logs.push(`Error saving items to database: ${JSON.stringify(error)}`);
  }
  return logs;
}

async function saveHeroDetails(heroDetails: HeroDetail[]): Promise<string[]> {
  const logs = [];
  try {
    await prisma.heroDetail.deleteMany({
      where: { name: { in: heroDetails.map((hero) => hero.name) } },
    });
    await prisma.heroDetail.createMany({ data: heroDetails });
  } catch (error) {
    console.error("Error saving items to database:", error);
    logs.push(`Error saving items to database: ${JSON.stringify(error)}`);
  }

  return logs;
}

async function uploadHeroesMedia(
  heroes: Pick<
    Hero,
    | "name"
    | "img1Liquipedia"
    | "img2Liquipedia"
    | "damageAudioLiquipedia"
    | "responsesLiquipedia"
  >[]
): Promise<string[]> {
  const logs: string[] = [];

  for (const hero of heroes) {
    try {
      const img1Buffer = await getBuffer(hero.img1Liquipedia);
      await delay(3333);
      const img2Buffer = await getBuffer(hero.img2Liquipedia);
      await delay(3333);
      const dmgAudioBuffer = await getBuffer(hero.damageAudioLiquipedia);
      await delay(3333);

      console.log(`updating media for ${hero.name}`);
      await supabase.storage
        .from("images")
        .upload(`hero_icons/${hero.name}_img1.png`, img1Buffer, {
          upsert: true,
        });

      await supabase.storage
        .from("images")
        .upload(`hero_icons/${hero.name}_img2.png`, img2Buffer, {
          upsert: true,
        });

      await supabase.storage
        .from("sounds")
        .upload(`hero_attacks/${hero.name}_attack.mp3`, dmgAudioBuffer, {
          upsert: true,
        });

      for (const [index, response] of hero.responsesLiquipedia.entries()) {
        const audioBuffer = await getBuffer(response);
        await supabase.storage
          .from("sounds")
          .upload(
            `hero_responses/${hero.name}_response${index}.mp3`,
            audioBuffer,
            { upsert: true }
          );
        await delay(3333);
      }
      await delay(3333);
    } catch (error) {
      console.error(`Failed to upload hero media for ${hero.name}:`, error);
      logs.push(
        `Failed to upload images for ${hero.name}: ${JSON.stringify(error)}`
      );
    }
  }

  return logs;
}

async function uploadCategoriesMedia(
  heroCategories: string[]
): Promise<string[]> {
  const logs: string[] = [];
  await Promise.all(
    heroCategories.map(async (category) => {
      let name = "";
      if (category.includes("Strength")) {
        name = "Strength";
      } else if (category.includes("Agility")) {
        name = "Agility";
      } else if (category.includes("Intelligence")) {
        name = "Intelligence";
      } else {
        name = "Universal";
      }
      try {
        const imgBuffer = await getBuffer(category);
        await supabase.storage
          .from("images")
          .upload(`hero_categories/${name}.png`, imgBuffer, { upsert: true });
      } catch (error) {
        console.error(
          `Failed to upload category media for ${category}:`,
          error
        );
        logs.push(
          `Failed to upload category media for ${category}: ${JSON.stringify(
            error
          )}`
        );
      }
    })
  );
  return logs;
}

async function saveHeroData(): Promise<string[]> {
  const logs: string[] = [];

  const { baseHeroes, baseHeroesLogs, categoryImgs } =
    await cheerioHelper.fetchBaseHeroes();
  console.log(`Found ${baseHeroes.length} heroes`);
  logs.push(...baseHeroesLogs);
  const { detailedHeroes, heroStatDetailsList, detailedHeroesLogs } =
    await fetchDetailedHeroes(baseHeroes);
  logs.push(...detailedHeroesLogs);

  // logs.push(...(await uploadCategoriesMedia(categoryImgs)));
  // logs.push(...(await uploadHeroesMedia(detailedHeroes)));
  logs.push(...(await saveHeroDetails(heroStatDetailsList)));
  logs.push(...(await saveHeroes(detailedHeroes)));

  return logs;
}

export default {
  saveHeroData,
  uploadCategoriesMedia,
  uploadHeroesMedia,
};
