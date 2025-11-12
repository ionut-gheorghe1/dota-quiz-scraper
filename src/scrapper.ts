import abilityService from './abilities/ability.service';
import heroService from './heroes/hero.service';
import itemService from './items/item.service';
import { prisma } from './lib/prisma';
import fs from 'fs';

export async function saveHeroes() {
  const logs = [];
  logs.push(...(await heroService.saveData()));

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function uploadHeroes() {
  const logs = [];
  const heroes = await prisma.hero.findMany();
  await prisma.$disconnect();
  if (heroes.length) {
    logs.push(...(await heroService.uploadData(heroes)));
  }

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function saveItems() {
  const logs = [];
  logs.push(...(await itemService.saveData()));

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function uploadItems() {
  const logs = [];
  const items = await prisma.item.findMany();
  await prisma.$disconnect();
  if (items.length) {
    logs.push(...(await itemService.uploadData(items)));
  }

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function saveAbilities() {
  const logs = [];
  const heroes = await prisma.hero.findMany({ select: { id: true, name: true } });
  await prisma.$disconnect();
  logs.push(...(await abilityService.saveData(heroes)));

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function uploadAbilities() {
  const logs = [];
  const abilities = await prisma.ability.findMany();
  await prisma.$disconnect();
  if (abilities.length) {
    logs.push(...(await abilityService.uploadData(abilities)));
  }

  fs.writeFile('logs.json', JSON.stringify(logs), (err: unknown) => console.log(err));
}

export async function uploadAllData(): Promise<string[]> {
  const uploadLogs = ['Upload logs'];

  const heroes = await prisma.hero.findMany();
  await prisma.$disconnect();
  if (heroes.length) {
    uploadLogs.push(...(await heroService.uploadData(heroes)));
  }

  const items = await prisma.item.findMany();
  await prisma.$disconnect();
  if (items.length) {
    uploadLogs.push(...(await itemService.uploadData(items)));
  }

  const abilities = await prisma.ability.findMany();
  await prisma.$disconnect();
  if (abilities.length) {
    uploadLogs.push(...(await abilityService.uploadData(abilities)));
  }

  fs.writeFile('logs.json', JSON.stringify(uploadLogs), (err: unknown) => console.log(err));
  await prisma.$disconnect();
  return uploadLogs;
}
