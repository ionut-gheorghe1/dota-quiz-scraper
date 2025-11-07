import heroService from "./heroes/hero.service";
import itemService from "./items/item.service";
import { prisma } from "./lib/prisma";

// too heavy
async function exec() {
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

  require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) =>
    console.log(err)
  );
}

export async function saveHeroes() {
  const logs = [];
  logs.push(...(await heroService.saveHeroData()));
  require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) =>
    console.log(err)
  );
}

export async function saveItems() {
  const logs = [];
  logs.push(...(await itemService.saveItems()));
  require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) =>
    console.log(err)
  );
}

export async function uploadHeroesMedia() {
  const logs = [];
  const heroes = await prisma.hero.findMany();
  if (heroes.length) {
    logs.push(...(await heroService.uploadHeroesMedia(heroes)));
  }

  require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) =>
    console.log(err)
  );
}

export async function uploadItemsMedia() {
  const logs = [];
  const items = await prisma.item.findMany();
  if (items.length) {
    logs.push(...(await itemService.uploadMedia(items)));
  }

  require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) =>
    console.log(err)
  );
}

export async function saveData() {
  const logs = [];
  logs.push(...(await heroService.saveHeroData()));
  logs.push(...(await itemService.saveItems()));
  require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) =>
    console.log(err)
  );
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

  require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) =>
    console.log(err)
  );
}
