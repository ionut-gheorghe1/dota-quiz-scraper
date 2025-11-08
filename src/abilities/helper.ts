import axios from 'axios';
import * as cheerio from 'cheerio';
import { AbilityType, AghanimUpgradeType, AudioType, ExtraAbilityType, SpellCostType, SpellTraitType, Ability } from './ability.model';
import { Element } from 'domhandler';
import { SUPABASE_PUBLIC_ENDPOINT } from '../constants';

export function parseAudioURL(url: string, name: string, index: number) {
  return `${SUPABASE_PUBLIC_ENDPOINT}/sounds/ability_sounds/${name}_sound${index}/mp3`;
}

export async function fetchHeroAbilities() {
  const { data: html } = await axios.get('https://liquipedia.net/dota2/Chaos_Knight');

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
  // reach the ability name div (first big div)
  const firstBigDiv = myDiv.children().first().children().first().children().first().children().first().children().first();

  // select the individual divs for each of my elements
  const defaultHotkeyDiv = firstBigDiv.children().first();
  const legacyHotkeyDiv = defaultHotkeyDiv.next();
  const abilityNameDiv = legacyHotkeyDiv.next();
  const spellAudiosDiv = abilityNameDiv.next();

  const defaultHotkeyValue = defaultHotkeyDiv.children('span').text();
  const legacyHotkeyValue = legacyHotkeyDiv.children('span').text();
  const nameValue = abilityNameDiv.text();
  const spellAudiosLiquipedia: string[] = [];
  const spellAudios: string[] = [];

  spellAudiosDiv.children('span').each((_, el) => {
    const url = $(el).find('source').attr('src') || '';
    spellAudiosLiquipedia.push(url);
    spellAudios.push(parseAudioURL(url, nameValue, _));
  });

  // second big div
  const secondBigDiv = firstBigDiv.next();
  const innerDiv = secondBigDiv.children().first();
  const typeValue = innerDiv.children('.spelltad_value').text() || '';
  const affectsValue = innerDiv.next().children('.spelltad_value').text() || '';
  const damageValue = innerDiv.next().next().children('.spelltad_value').text() || '';

  // third big div
  const thirdBigDiv = secondBigDiv.next();

  const imgDiv = thirdBigDiv.children().first();
  const descriptionDiv = imgDiv.next();

  const imgSrc = imgDiv.find('img').attr('src') || '';
  const descriptionValue = descriptionDiv.text();
  const loreDiv = thirdBigDiv.siblings('.spelllore');
  const loreValue = loreDiv.text();

  const spellCostDiv = loreDiv.prev();
  const cooldownValue = spellCostDiv.find('.spellcost_value').first().text() || '';
  const manaCostValue = spellCostDiv.find('.spellcost_value').first().next().text() || '';

  return {
    defaultHotkey: defaultHotkeyValue,
    legacyHotkey: legacyHotkeyValue,
    name: nameValue,
    spellAudiosLiquipedia: spellAudiosLiquipedia,
    spellAudios: spellAudios,
    type: typeValue,
    affects: affectsValue,
    damage: damageValue,
    img: imgSrc,
    description: descriptionValue,
    cooldown: cooldownValue,
    manaCost: manaCostValue,
    lore: loreValue,
    heroName: 'string',
  };
}
