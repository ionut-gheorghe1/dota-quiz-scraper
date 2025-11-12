import axios from 'axios';
import * as cheerio from 'cheerio';
import { Ability } from './ability.model';
import { Element } from 'domhandler';
import { SUPABASE_PUBLIC_ENDPOINT } from '../constants';
import { getTrueUrl } from '../common-helper';

export function parseAudioURL(name: string, index: number): string {
  return `${SUPABASE_PUBLIC_ENDPOINT}/sounds/ability_sounds/${name.split(' ').join('_')}_sound${index}.mp3`;
}

export function parseImgURL(name: string): string {
  return `${SUPABASE_PUBLIC_ENDPOINT}/images/ability_icons/${name.split(' ').join('_')}_img.png`;
}

export async function fetchHeroAbilities(url: string): Promise<Ability[]> {
  const { data: html } = await axios.get(url);

  const $ = cheerio.load(html);
  const result: Ability[] = [];

  const elements = $('#Abilities').parent().nextAll('.spellcard-wrapper').toArray();

  for (const el of elements) {
    const ability = await fetchAbilityDetails($(el), $);
    result.push(ability);
  }

  return result;
}

export async function fetchAbilityDetails(myDiv: cheerio.Cheerio<Element>, $: cheerio.CheerioAPI): Promise<Ability> {
  // keys + name + sounds div
  const firstBigDiv = myDiv.children().first().children().first().children().first().children().first().children().first();

  let defaultHotkeyValue = '';
  let legacyHotkeyValue = '';

  firstBigDiv.children().each((_, el) => {
    const myElement = $(el);
    if (myElement.attr('title') === 'Default Hotkey') {
      defaultHotkeyValue = myElement.find('span').text();
    }
    if (myElement.attr('title') === 'Legacy Keys') {
      legacyHotkeyValue = myElement.find('span').text();
    }
  });

  const abilityNameDiv = firstBigDiv.children('span');
  const spellAudiosDiv = abilityNameDiv.next();

  const nameValue = abilityNameDiv.text().trim();

  const spellAudiosLiquipedia: string[] = [];
  const spellAudios: string[] = [];

  spellAudiosDiv.children('span').each((_, el) => {
    const url = $(el).find('source').attr('src') || '';
    spellAudiosLiquipedia.push(getTrueUrl(url));
    spellAudios.push(parseAudioURL(nameValue, _));
  });

  // type + affects + damage div
  const secondBigDiv = firstBigDiv.next();
  const innerDiv = secondBigDiv.children().first();
  const typeValue = innerDiv.children('.spelltad_value').text();
  const affectsValue = innerDiv.next().children('.spelltad_value').text();
  const damageValue = innerDiv.next().next().children('.spelltad_value').text();

  // ability image + description div
  const thirdBigDiv = secondBigDiv.next();

  const imgDiv = thirdBigDiv.children().first();
  const descriptionDiv = imgDiv.next();

  const imgSrc = getTrueUrl(imgDiv.find('img').attr('src') || '');
  const descriptionValue = descriptionDiv.text();

  // lore div
  const loreDiv = thirdBigDiv.siblings('.spelllore');
  const loreValue = loreDiv.text().trim();

  // ability cost div
  const spellCostDiv = loreDiv.prev();

  const cooldownValue = spellCostDiv.find('.spellcost_value').first().text().trim();
  const manaCostValue = spellCostDiv.find('.spellcost_value').last().text().trim();

  const heroName = $('#firstHeading').find('.mw-page-title-main').text().trim();

  return {
    defaultHotkey: defaultHotkeyValue,
    legacyHotkey: legacyHotkeyValue,
    name: nameValue,
    spellAudiosLiquipedia: spellAudiosLiquipedia,
    spellAudios: spellAudios,
    type: typeValue,
    affects: affectsValue,
    damageType: damageValue,
    img: parseImgURL(nameValue),
    imgLiquipedia: imgSrc,
    description: descriptionValue,
    cooldown: cooldownValue,
    manaCost: manaCostValue,
    lore: loreValue,
    heroName: heroName,
  };
}
