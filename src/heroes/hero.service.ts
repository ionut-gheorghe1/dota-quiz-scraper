import axios from "axios";
import * as cheerio from "cheerio";
import { AnyNode } from "domhandler";
import { prisma } from "../lib/prisma";
import supabase from "../supabase";
import { HEROES_URL, SUPABASE_PUBLIC_ENDPOINT } from "../constants";
import { BaseHero, Hero } from "./hero.model";
import { delay } from "../items/helper";
import { getTrueUrl } from "../common-helper";
import { get } from "http";

const categoryImgsLiquipedia: string[] = [];

async function fetchBaseHeroes(): Promise<BaseHero[]> {
  const { data: html } = await axios.get(HEROES_URL);

  const $ = cheerio.load(html);
  const heroes: BaseHero[] = [];

  $(".heroes-panel__category").each((_, el) => {
    // TODO split this monster if possible

    const titleElement = $(el.firstChild || "");
    const aElement = titleElement.children('a').first();
    const imgCategoryElement = aElement.children('img').first();
    const imgCategory = getTrueUrl(imgCategoryElement.attr('src') || "");
    categoryImgsLiquipedia.push(getTrueUrl(imgCategory));

    const category = titleElement.text().toLowerCase().split('(')[0].trim();
    const listElement = $(el.lastChild || "");
    console.log("category", category);

    listElement.children().each((_, li) => {
        const liElement = $(li);
        const heroName = liElement.text().trim();
        const card = liElement.children().first();
        const img = card.children('img').first().attr('src');

        heroes.push({
          name: heroName,
          img1Liquipedia: getTrueUrl(img || ""),
          category,
        });
    })
  });

  return heroes;
}

async function fetchHeroDetails(hero: BaseHero): Promise<Hero> {
  return {} as Hero;
}

async function main(): Promise<string[]> {
  const logs: string[] = [];
  let detailedHeroes: BaseHero[] = [];
  try {
    detailedHeroes = await fetchBaseHeroes();
  } catch (error) {
    console.error("Error fetching heroes:", error);
    logs.push(`Error fetching heroes list: ${JSON.stringify(error)}`);
  }
  console.log(`Found ${detailedHeroes.length} heroes`);

  for (const hero of detailedHeroes) {
    let detailed;
    console.log(`Fetching details for: ${hero.name}`);
    try {
      detailed = await fetchHeroDetails(hero);
    } catch (error) {
      console.error(`Failed to fetch details for ${hero.name}:`, error);
      logs.push(
        `Failed to fetch details for ${hero.name}: ${JSON.stringify(error)}`
      );
      continue;
    }
    detailedHeroes.push(detailed);
    await delay(2000);
  }

  return logs;
}

export default {
  main,
};
