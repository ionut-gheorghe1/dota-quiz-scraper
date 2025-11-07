import { HEROES_URL, SUPABASE_PUBLIC_ENDPOINT } from "../constants";
import { BaseHero, Hero, HeroDetail } from "./hero.model";
import axios from "axios";
import * as cheerio from "cheerio";
import { getTrueUrl } from "../common-helper";
import { AnyNode } from "domhandler";

export function parseRoles(rolesText: string): string[] {
  const split = rolesText.split("Roles:")[1].trim();
  return rolesText.split("  ");
}

export function parseAdjectives(adjectivesText: string): string[] {
  const split = adjectivesText.split("Adjectives")[1].trim();
  const withoutLegs = split.split("Legs")[0].trim();
  const adjectives = withoutLegs.split(", ");
  return adjectives;
}

export function parseArmor(armorText: string): string {
  const armorValue = armorText.trim().split("Armor")[0].trim();
  return armorValue;
}

export function parseArmorResist(magicResistText: string): string {
  const magicResistValue = magicResistText
    .trim()
    .split("Magic Resist")[0]
    .trim();
  return magicResistValue;
}

export function parseProjectileSpeed(projectileSpeedText: string): string {
  const projectileSpeedValue = projectileSpeedText
    .trim()
    .split("Projectile Speed")[0]
    .trim();
  return projectileSpeedValue;
}

export function parseAttackRange(attackRangeText: string): string {
  const attackRangeValue = attackRangeText
    .trim()
    .split("Attack Range")[0]
    .trim();
  return attackRangeValue;
}

export function parseAttackSpeed(attackSpeedText: string): string {
  const attackSpeedValue = attackSpeedText
    .trim()
    .split("Attack Speed")[0]
    .trim();
  return attackSpeedValue;
}

export function parseAnimation(animationText: string): string {
  const animationValue = animationText.trim().split("Animation")[0].trim();
  return animationValue;
}

export function parseMoveSpeed(moveSpeedText: string): string {
  const moveSpeedValue = moveSpeedText.trim().split("Link")[0].trim();
  return moveSpeedValue;
}

export function parseTurnRate(turnRateText: string): string {
  const turnRateValue = turnRateText.trim().split("Turn Rate")[0].trim();
  return turnRateValue;
}

export function parseCollisionSize(collisionSizeText: string): string {
  const collisionSizeValue = collisionSizeText
    .trim()
    .split("Collision Size")[0]
    .trim();
  return collisionSizeValue;
}

export function parseBoundRadius(boundRadiusText: string): string {
  const boundRadiusValue = boundRadiusText
    .trim()
    .split("Bound Radius")[0]
    .trim();
  return boundRadiusValue;
}

export function parseVisionRange(visionRangeText: string): string {
  const visionRangeValue = visionRangeText
    .trim()
    .split("Vision Range")[0]
    .trim();
  return visionRangeValue;
}

export function parseQuote(quoteText: string): string {
  const quoteValue = quoteText.trim().split("Link")[0].trim();
  return quoteValue;
}

export async function fetchBaseHeroes(): Promise<{
  baseHeroes: BaseHero[];
  baseHeroesLogs: string[];
  categoryImgs: string[];
}> {
  const baseHeroes: BaseHero[] = [];
  const baseHeroesLogs = [];
  const categoryImgs: string[] = [];

  try {
    const { data: html } = await axios.get(HEROES_URL);
    const $ = cheerio.load(html);
    $(".heroes-panel__category").each((_, el) => {
      // TODO split this monster if possible

      const titleElement = $(el.firstChild || "");
      const aElement = titleElement.children("a").first();
      const imgCategoryElement = aElement.children("img").first();
      const imgCategory = getTrueUrl(imgCategoryElement.attr("src") || "");
      categoryImgs.push(getTrueUrl(imgCategory));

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
          baseHeroes.push({
            name: heroName,
            img1Liquipedia: getTrueUrl(img || ""),
            category,
            url: getTrueUrl(href),
          });
        }
      });
    });
  } catch (error) {
    console.error("Error fetching heroes:", error);
    baseHeroesLogs.push(`Error fetching heroes list: ${JSON.stringify(error)}`);
  }

  return { baseHeroes, baseHeroesLogs, categoryImgs };
}

export function parseRightPanelData(
  heroName: string,
  rightPanel: cheerio.Cheerio<AnyNode>,
): {
  heroStatDetails: HeroDetail;
  img2: string;
  stats: string[];
  damageAudioSrc: string;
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

  const damageDiv = damageTr.children("td").first().children("div").first();
  const damage = damageDiv.children("a").first().text().trim();
  const damageAudio = damageDiv
    .children("span")
    .first()
    .children("audio")
    .first();
  const damageAudioSrc = damageAudio.children("source").first().attr("src");
  return {
    img2: imgBig,
    stats,
    damageAudioSrc: damageAudioSrc ? getTrueUrl(damageAudioSrc) : "",
    heroStatDetails: {
      name: heroName,
      hp: hpTr.text().trim(),
      mp: mpTr.text().trim(),
      armor: parseArmor(armorTr.text()),
      magicResist: parseArmorResist(magicResistTr.text()),
      damage,
      projectileSpeed: parseProjectileSpeed(projectileSpeedTr.text()),
      attackRange: parseAttackRange(attackRangetTr.text()),
      attackSpeed: parseAttackSpeed(attackSpeedTr.text()),
      animation: parseAnimation(animationTr.text()),
      moveSpeed: parseMoveSpeed(moveSpeedTr.text()),
      turnRate: parseTurnRate(turnRateTr.text()),
      collisionSize: parseCollisionSize(collisionSizeTr.text()),
      boundRadius: parseBoundRadius(boundRadiusTr.text()),
      visionRange: parseVisionRange(visionRangeTr.text()),
    },
  };
}

export function parseMainPanelData(mainPanel: cheerio.Cheerio<AnyNode>): {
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

export async function parseResponses(hero: BaseHero): Promise<string[]> {
  const responses: string[] = [];

  const { data: html } = await axios.get(`${hero.url}/Responses`);
  const $ = cheerio.load(html);
  const loadoutSpan = $("#Loadout");
  const responsesList = loadoutSpan.parent().next();
  responsesList.children().each((_, li) => {
    const cheerioLi = $(li);
    const audio = cheerioLi.children("span").first().children("audio").first();

    const responseSrc = audio.children("source").first().attr("src");
    if (responseSrc) {
      responses.push(getTrueUrl(responseSrc));
    }
  });

  return responses;
}

export async function fetchHeroDetails(
  hero: BaseHero,
): Promise<{ hero: Hero; heroStatDetails: HeroDetail }> {
  const { data: html } = await axios.get(hero.url);
  const $ = cheerio.load(html);
  const mainContentWrapper = $("#mw-content-text");
  const mainContent = mainContentWrapper.children(".mw-content-ltr").first();
  const rightPanel = mainContent.children("div").first().next();
  const mainPanel = mainContent.children(".table-responsive").first();
  const { img2, stats, damageAudioSrc, heroStatDetails } = parseRightPanelData(
    hero.name,
    rightPanel,
  );
  const { shortDescription, description, roles, adjectives } =
    parseMainPanelData(mainPanel);
  const quote = $(".quote");
  const quoteText = parseQuote(quote.text());
  const lore = quote.next().children().first().children().first().next();
  const loreText = lore.text().trim();

  const responsesLiquipedia = await parseResponses(hero);

  return {
    hero: {
      ...hero,
      quote: quoteText,
      damageAudioLiquipedia: damageAudioSrc,
      damageAudio: `${SUPABASE_PUBLIC_ENDPOINT}/sounds/hero_attacks/${hero.name}_attack.mp3`,
      lore: loreText,
      shortDescription,
      description,
      roles,
      adjectives,
      img2Liquipedia: img2,
      stats,
      responses: responsesLiquipedia.map(
        (_, idx) =>
          `${SUPABASE_PUBLIC_ENDPOINT}/sounds/ability_sounds/${hero.name}_response${idx}.mp3`,
      ),
      responsesLiquipedia: responsesLiquipedia,
      img1: `${SUPABASE_PUBLIC_ENDPOINT}/images/hero_icons/${hero.name}_img1.png`,
      img2: `${SUPABASE_PUBLIC_ENDPOINT}/images/hero_icons/${hero.name}_img2.png`,
    },
    heroStatDetails,
  };
}
