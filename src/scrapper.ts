import abilityService from './abilities/ability.service';
import heroService from './heroes/hero.service';
import itemService from './items/item.service';
import { prisma } from './lib/prisma';
import fs from 'fs';

// too heavy
export async function exec() {
  const logs = [];
  logs.push(...(await itemService.saveItems()));
  logs.push(...(await heroService.saveHeroData()));

  const heroes = await prisma.hero.findMany();
  if (heroes.length) {
    logs.push(...(await heroService.uploadHeroesMedia(heroes)));
  }
  const items = await prisma.item.findMany();
  if (items.length) {
    logs.push(...(await itemService.uploadMedia(items)));
  }

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function saveHeroes() {
  const logs = [];
  logs.push(...(await heroService.saveHeroData()));
  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function saveItems() {
  const logs = [];
  logs.push(...(await itemService.saveItems()));
  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function saveAbilities() {
  const logs = [];
  const heroes = await prisma.hero.findMany({ select: { id: true, name: true } });
  if (heroes.length) {
    logs.push(...(await abilityService.saveAbilityData(heroes)));
  }
  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function uploadHeroesMedia() {
  const logs = [];
  const heroes = await prisma.hero.findMany();
  if (heroes.length) {
    logs.push(...(await heroService.uploadHeroesMedia(heroes)));
  }

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function uploadItemsMedia() {
  const logs = [];
  const items = await prisma.item.findMany();
  if (items.length) {
    logs.push(...(await itemService.uploadMedia(items)));
  }

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function saveData() {
  const logs = [];
  logs.push(...(await heroService.saveHeroData()));
  logs.push(...(await itemService.saveItems()));
  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function uploadMedia() {
  const logs = [];
  const heroes = await prisma.hero.findMany();
  if (heroes.length) {
    logs.push(...(await heroService.uploadHeroesMedia(heroes)));
  }
  const items = await prisma.item.findMany();
  if (items.length) {
    logs.push(...(await itemService.uploadMedia(items)));
  }

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}
