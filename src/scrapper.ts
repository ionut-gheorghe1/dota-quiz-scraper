import heroService from "./heroes/hero.service";
import itemService from "./items/item.service";

export async function exec() {
    const logs = [];
    // logs.push(...await itemService.main());
    logs.push(...await heroService.main());

    require("fs").writeFile("logs.json", JSON.stringify(logs), (err: unknown) => console.log(err));
}