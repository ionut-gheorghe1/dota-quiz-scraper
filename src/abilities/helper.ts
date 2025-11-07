import axios from 'axios';
import * as cheerio from 'cheerio';
import { AbilityType, AghanimUpgradeType, AudioType, ExtraAbilityType, SpellCostType, SpellTraitType, Ability } from './ability.model';

export async function fetchAbilityDetails(): Promise<Ability> {
  const { data: html } = await axios.get('https://liquipedia.net/dota2/Chaos_Knight');

  const $ = cheerio.load(html);
  //const myDiv = $('#Abilities').parent().next().next().children().first().children().first();
  const myDiv = $('#Abilities').parent().find('.table');
  console.log(myDiv.attr('class'));

  // reach the ability name div (first big div)
  const secondDiv = myDiv.children().first();
  const thirdDiv = secondDiv.children().first();
  const firstBigDiv = thirdDiv.children().first();

  // select the individual divs for each of my elements
  const defaultHotkeyDiv = firstBigDiv.children().first();
  const legacyHotkeyDiv = defaultHotkeyDiv.next();
  const abilityNameDiv = legacyHotkeyDiv.next();
  const audioDiv = abilityNameDiv.next();

  const defaultHotkeyValue = defaultHotkeyDiv.children('span').text();
  console.log(defaultHotkeyValue);

  const legacyHotkeyValue = legacyHotkeyDiv.children('span').text();
  const abilityNameValue = abilityNameDiv.text();
  const spellSounds: AudioType[] = [];

  audioDiv.children().each((_, el) => {
    const liElement = $(el);
    const audioSrc = liElement.children('source').attr('src') || '';
    spellSounds.push({
      audioSrc: audioSrc,
    });
  });

  // second big div
  const secondBigDiv = firstBigDiv.next();
  const abilityTypes: AbilityType[] = [];

  secondBigDiv.children().each((_, el) => {
    const liElement = $(el);
    const typeName = liElement.children('span').text();
    const typeValue = liElement.children('.spelltad_value').text();
    abilityTypes.push({
      type: typeName,
      value: typeValue,
    });
  });

  // third big div
  const thirdBigDiv = secondBigDiv.next();

  const abilityDiv = thirdBigDiv.children().first();
  const abilityDescriptionDiv = abilityDiv.next();

  const abilitySrc = abilityDiv.children('img').attr('src') || '';
  const abilityDescription = abilityDescriptionDiv.text();

  // fourth big div
  const fourthBigDiv = thirdBigDiv.next();

  const spellTraits: SpellTraitType[] = [];

  fourthBigDiv.children().each((_, el) => {
    const liElement = $(el);
    const liElementName = liElement.children('a').text();
    const liElementValue = liElement.text().trim();
    spellTraits.push({
      name: liElementName,
      value: liElementValue,
    });
  });

  //fifth big div
  const fifthBigDiv = fourthBigDiv.next();
  fifthBigDiv.children().each((_, el) => {
    const liElement = $(el);
    const liElementName = liElement.children().first().text();
    const liElementValue = liElement.text().trim();
    spellTraits.push({
      name: liElementName,
      value: liElementValue,
    });
  });

  //sixth big div
  const sixthBigDiv = fifthBigDiv.next();
  const extraAbilityDescriptions: ExtraAbilityType[] = [];

  extraAbilityDescriptions.push({
    imageSrc: sixthBigDiv.children('img').attr('src') || '',
    additionalEffectDescription: sixthBigDiv.children().last().text().trim(),
  });

  //seventh big div
  const seventhBigDiv = sixthBigDiv.next();
  seventhBigDiv.children().each((_, el) => {
    const liElement = $(el);
    const liElementName = liElement.children().first().text().trim();
    const liElementValue = liElement.text();
    extraAbilityDescriptions.push({
      additionalEffectName: liElementName,
      additionalEffectValue: liElementValue,
    });
  });

  // eighth big div
  const eighthBigDiv = seventhBigDiv.next();
  const aghanimUpgrade: AghanimUpgradeType[] = [];
  aghanimUpgrade.push({
    imageSrc: eighthBigDiv.children('img').attr('src') || '',
    nameOfUprade: eighthBigDiv.children('span').text(),
    additionalEffectDescription: eighthBigDiv.children().last().text().trim(),
  });

  // ninth big div
  const ninthBigDiv = eighthBigDiv.next();
  ninthBigDiv.children().each((_, el) => {
    const liElement = $(el);
    const liElementName = liElement.children().first().text().trim();
    const liElementUpgradableName = liElement.children().next().attr('title');
    const liElementUpgradableImg = liElement.children('img').attr('src');
    const liElementValue = liElement.children().last().text().trim();
    aghanimUpgrade.push({
      upgradable: liElementName,
      byWhat: liElementUpgradableName,
      byWhatSrc: liElementUpgradableImg,
      value: liElementValue,
    });
  });

  //tenth big div
  const tenthBigDiv = ninthBigDiv.next();
  const spellCost: SpellCostType[] = [
    {
      cooldownSrc: tenthBigDiv.children().first().children('img').attr('src') || '',
      cooldowns: tenthBigDiv.children('.spellcost_value').text(),
      manaCostSrc: tenthBigDiv.find('.spellcost_icon').children('img').attr('src') || '',
      manaCost: tenthBigDiv.find('.spellcost_value').text().trim(),
    },
  ];

  //eleventh big div
  const eleventhBigDiv = tenthBigDiv.next();
  const spellQuote = eleventhBigDiv.text();

  return {
    defaultHotkey: defaultHotkeyValue,
    legacyHotkey: legacyHotkeyValue,
    abilityName: abilityNameValue,
    spellSounds: spellSounds,
    abilityTypes: abilityTypes,
    abilitySrc: abilitySrc,
    abilityDescription: abilityDescription,
    spellTraits: spellTraits,
    ExtraAbilityDescriptions: extraAbilityDescriptions,
    aghanimUpgrade: aghanimUpgrade,
    spellCost: spellCost,
    spellQuote: spellQuote,
  };
}
