import axios from "axios";
import * as cheerio from "cheerio";
import { AnyNode } from "domhandler";
import { prisma } from "../lib/prisma";
import supabase from "../supabase";
import { HEROES_URL, SUPABASE_PUBLIC_ENDPOINT } from "../constants";
import { BaseHero, Hero, HeroStatDetails } from "./hero.model";
import { delay, getTrueUrl } from "../common-helper";
import { get } from "http";
import { parseAdjectives, parseRoles } from "./helper";

const categoryImgsLiquipedia: string[] = [];

async function fetchBaseHeroes(): Promise<BaseHero[]> {
  const { data: html } = await axios.get(HEROES_URL);

  const $ = cheerio.load(html);
  const heroes: BaseHero[] = [];

  $(".heroes-panel__category").each((_, el) => {
    // TODO split this monster if possible

    const titleElement = $(el.firstChild || "");
    const aElement = titleElement.children("a").first();
    const imgCategoryElement = aElement.children("img").first();
    const imgCategory = getTrueUrl(imgCategoryElement.attr("src") || "");
    categoryImgsLiquipedia.push(getTrueUrl(imgCategory));

    const category = titleElement.text().toLowerCase().split("(")[0].trim();
    const listElement = $(el.lastChild || "");

    listElement.children().each((_, li) => {
      const liElement = $(li);
      const heroName = liElement.text().trim();
      const card = liElement.children().first();
      const img = card.children("img").first().attr("src");
      const a = card.children("div").first().children("a").first();
      const href = $(a).attr("href");

      if (heroName && img && href) {
        heroes.push({
          name: heroName,
          img1Liquipedia: getTrueUrl(img || ""),
          category,
          url: getTrueUrl(href),
        });
      }
    });
  });

  return heroes;
}

function parseRightPanelData(rightPanel: cheerio.Cheerio<AnyNode>): {
  heroStatDetails: HeroStatDetails;
  img2: string;
  stats: string[];
} {
  const firstDivContainingImgAndStats = rightPanel.children("div").first();
  const imgDiv = firstDivContainingImgAndStats.children("div").first();
  const statsDiv = imgDiv.next();
  const aContainingImg = imgDiv.children("a").first();
  const img = aContainingImg.children("img").first();

  const imgBig = getTrueUrl(img.attr("src") || "");
  const stats = statsDiv.text().trim().split("\n");

  const thirdDivContainingDetails = firstDivContainingImgAndStats.next().next();
  const detailsTable = thirdDivContainingDetails.children("table").first();
  const tbody = detailsTable.children("tbody").first();

  const hpTr = tbody.children("tr").first().next();
  const mpTr = hpTr.next();
  const armorTr = mpTr.next();
  const magicResistTr = armorTr.next();
  const damageTr = magicResistTr.next();
  const projectileSpeedTr = damageTr.next();
  const attackRangetTr = projectileSpeedTr.next();
  const attackSpeedTr = attackRangetTr.next();
  const animationTr = attackSpeedTr.next();
  const moveSpeedTr = animationTr.next();
  const turnRateTr = moveSpeedTr.next();
  const collisionSizeTr = turnRateTr.next();
  const boundRadiusTr = collisionSizeTr.next();
  const visionRangeTr = boundRadiusTr.next();

  return {
    img2: imgBig,
    stats,
    heroStatDetails: {
      hp: hpTr.text().trim(),
      mp: mpTr.text().trim(),
      armor: armorTr.text().trim(),
      magicResist: magicResistTr.text().trim(),
      damage: damageTr.text().trim(),
      projectileSpeed: projectileSpeedTr.text().trim(),
      attackRange: attackRangetTr.text().trim(),
      attackSpeed: attackSpeedTr.text().trim(),
      animation: animationTr.text().trim(),
      moveSpeed: moveSpeedTr.text().trim(),
      turnRate: turnRateTr.text().trim(),
      collisionSize: collisionSizeTr.text().trim(),
      boundRadius: boundRadiusTr.text().trim(),
      visionRange: visionRangeTr.text().trim(),
    },
  };
}

function parseMainPanelData(mainPanel: cheerio.Cheerio<AnyNode>): {
  shortDescription: string;
  description: string;
  adjectives: string[];
  roles: string[];
} {
  const tbody = mainPanel.children("table").first().children("tbody").first();
  const shortDescriptionTr = tbody.children("tr").first().next();
  const descriptionTr = shortDescriptionTr.next();
  const rolesTr = descriptionTr.next().next();
  const adjectivesTr = rolesTr.next();

  return {
    shortDescription: shortDescriptionTr.text(),
    description: descriptionTr.text(),
    roles: parseRoles(rolesTr.text()),
    adjectives: parseAdjectives(adjectivesTr.text()),
  };
}

async function fetchHeroDetails(
  hero: BaseHero
): Promise<{ hero: Hero; heroStatDetails: HeroStatDetails }> {
  const { data: html } = await axios.get(hero.url);
  const $ = cheerio.load(html);
  const mainContentWrapper = $("#mw-content-text");
  const mainContent = mainContentWrapper.children(".mw-content-ltr").first();
  const rightPanel = mainContent.children("div").first().next();
  const mainPanel = mainContent.children(".table-responsive").first();
  const { img2, stats, heroStatDetails } = parseRightPanelData(rightPanel);
  const { shortDescription, description, roles, adjectives } =
    parseMainPanelData(mainPanel);

  return {
    hero: {
      ...hero,
      lore: "",
      shortDescription,
      description,
      roles,
      adjectives,
      img2Liquipedia: img2,
      stats,
      responses: [],
      responsesLiquipedia: [],
      img1: `${SUPABASE_PUBLIC_ENDPOINT}/images/hero_icons/${hero.name}_img1.png`,
      img2: `${SUPABASE_PUBLIC_ENDPOINT}/images/hero_icons/${hero.name}_img2.png`,
    },
    heroStatDetails,
  };
}

async function main(): Promise<string[]> {
  const logs: string[] = [];
  let baseHeroes: BaseHero[] = [];
  let detailedHeroes: Hero[] = [];
  try {
    baseHeroes = await fetchBaseHeroes();
  } catch (error) {
    console.error("Error fetching heroes:", error);
    logs.push(`Error fetching heroes list: ${JSON.stringify(error)}`);
  }
  console.log(`Found ${baseHeroes.length} heroes`);

  for (const baseHero of baseHeroes) {
    let detailed;
    console.log(`Fetching details for: ${baseHero.name}`);
    try {
      const { hero, heroStatDetails } = await fetchHeroDetails(baseHero);
      detailed = hero;
      console.log("detailed:", detailed);
      console.log('heroStatDetails:', heroStatDetails);
    } catch (error) {
      console.error(`Failed to fetch details for ${baseHero.name}:`, error);
      logs.push(
        `Failed to fetch details for ${baseHero.name}: ${JSON.stringify(error)}`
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
