import axios from "axios";
import * as cheerio from "cheerio";
import { AnyNode } from "domhandler";
import { mapToModel, splitNameAndGold } from "./helper";
import { ITEMS_URL, SUPABASE_PUBLIC_ENDPOINT } from "../constants";
import { BaseItem, Item } from "./item.model";
import { prisma } from "../lib/prisma";
import supabase from "../supabase";
import { getBuffer, getTrueUrl, delay } from "../common-helper";

async function fetchBaseItems(): Promise<BaseItem[]> {
  const { data: html } = await axios.get(ITEMS_URL);

  const $ = cheerio.load(html);
  const items: BaseItem[] = [];

  $(".itemlist").each((_, el) => {
    const category = $(el).prev().text().trim().split("[")[0];

    $(el)
      .find("a")
      .filter((_, a) => {
        const name = $(a).attr("title")?.trim() || "";
        return name !== "Gold" && name.includes("(") && name.includes(")");
      })
      .each((_, a) => {
        const nameAndGold = $(a).attr("title")?.trim();
        const { name, gold } = splitNameAndGold(nameAndGold || "");
        const img = $(a).find("img").attr("src");
        const href = $(a).attr("href");

        if (name && img && href) {
          const item = {
            name,
            img1Liquipedia: getTrueUrl(img),
            category,
            url: getTrueUrl(href),
            cost: gold,
          };
          items.push(item);
        }
      });
  });

  return items;
}

async function fetchItemDetails(item: BaseItem): Promise<Item> {
  const { data: html } = await axios.get(item.url);

  const $ = cheerio.load(html);

  const table = $(".fo-nttax-infobox-wrapper");
  const tbody = $($(table).children()[0]);

  const img2Liquipedia = getImageBig($, tbody);
  const lore = getLore($, tbody);

  return {
    ...item,
    lore,
    img2Liquipedia,
    img1: `${SUPABASE_PUBLIC_ENDPOINT}/images/item_icons/${item.name}_img1.png`,
    img2: `${SUPABASE_PUBLIC_ENDPOINT}/images/item_icons/${item.name}_img2.png`,
  };
}

function getLore($: cheerio.CheerioAPI, tbody: cheerio.Cheerio<AnyNode>) {
  const trDescription = $(tbody.children()[2]);
  return trDescription.text().trim();
}

function getImageBig($: cheerio.CheerioAPI, tbody: cheerio.Cheerio<AnyNode>) {
  let imageBig = "";
  const trImage = $(tbody.children()[1]);
  $(trImage).each((_, a) => {
    const img = $(a).find("img").attr("src");
    const href = $(a).find("a").attr("href");

    if (img && href) {
      imageBig = getTrueUrl(img);
    }
  });
  return imageBig;
}

async function uploadImages(
  item: Pick<Item, "name" | "img1Liquipedia" | "img2Liquipedia">
): Promise<void> {
  const img1Buffer = await getBuffer(item.img1Liquipedia);
  await delay(3333);
  const img2Buffer = await getBuffer(item.img2Liquipedia);
  await delay(3333);

  await supabase.storage
    .from("images")
    .upload(`item_icons/${item.name}_img1.png`, img1Buffer, { upsert: true });
  await supabase.storage
    .from("images")
    .upload(`item_icons/${item.name}_img2.png`, img2Buffer, { upsert: true });
  await delay(3333);
}

async function uploadMedia(
  items: Pick<Item, "name" | "img1Liquipedia" | "img2Liquipedia">[]
): Promise<string[]> {
  const logs: string[] = [];
  await Promise.all(
    items.map(async (item) => {
      try {
        await uploadImages(item);
        await delay(3333);
      } catch (error) {
        console.error(`Failed to upload images for ${item.name}:`, error);
        logs.push(
          `Failed to upload images for ${item.name}: ${JSON.stringify(error)}`
        );
      }
    })
  );
  return logs;
}

async function saveItems(): Promise<string[]> {
  const logs = [];
  let items: BaseItem[] = [];
  try {
    items = await fetchBaseItems();
  } catch (error) {
    console.error("Failed to fetch item list:", error);
    logs.push(`Failed to fetch item list: ${JSON.stringify(error)}`);
  }
  console.log(`Found ${items.length} items`);

  const detailedItems: Item[] = [];
  for (const item of items) {
    let detailed;
    console.log(`Fetching details for: ${item.name}`);
    try {
      detailed = await fetchItemDetails(item);
    } catch (error) {
      console.error(`Failed to fetch details for ${item.name}:`, error);
      logs.push(
        `Failed to fetch details for ${item.name}: ${JSON.stringify(error)}`
      );
      continue;
    }

    const { errors, fixed } = mapToModel(detailed);

    logs.push(...errors);
    detailedItems.push(fixed);
    await delay(3333);
  }

  try {
    await prisma.item.deleteMany({
      where: { name: { in: detailedItems.map((item) => item.name) } },
    });
    await prisma.item.createMany({ data: detailedItems });
  } catch (error) {
    console.error("Error saving items to database:", error);
    logs.push(`Error saving items to database: ${JSON.stringify(error)}`);
  }

  return logs;
}

export default {
  saveItems,
  uploadMedia,
};
