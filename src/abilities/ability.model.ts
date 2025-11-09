export interface AudioType {
  audioSrc: string;
}

export interface AbilityType {
  type: string;
  value: string;
}

export interface SpellTraitType {
  name: string;
  value: string;
}

export interface ExtraAbilityType {
  imageSrc?: string;
  additionalEffectDescription?: string;
  additionalEffectName?: string;
  additionalEffectValue?: string;
}

export interface AghanimUpgradeType {
  imageSrc?: string;
  nameOfUprade?: string;
  additionalEffectDescription?: string;
  upgradable?: string;
  byWhat?: string;
  byWhatSrc?: string;
  value?: string;
}

export interface SpellCostType {
  cooldownSrc: string;
  cooldowns: string;
  manaCostSrc: string;
  manaCost: string;
}

export interface Ability {
  defaultHotkey: string;
  legacyHotkey: string;
  name: string;
  spellAudiosLiquipedia: string[];
  spellAudios: string[];
  type: string;
  affects: string;
  damageType: string;
  img: string;
  description: string;
  cooldown: string;
  manaCost: string;
  lore: string;
  heroName: string;
}
