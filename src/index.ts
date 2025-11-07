import { config } from "dotenv";
import { prisma } from "./lib/prisma";
import * as scrapper from './scrapper';
import axios from "axios";

axios.defaults.headers.common['User-Agent'] = 'Dota-quiz-scrapper/1.0.0 (petre.cosmin1997@gmail.com)';
axios.defaults.headers.common['Accept-Encoding'] = 'gzip';


config();

scrapper.saveHeroes().then(() => console.log('save heroes done'));
// uploadMedia();

process.on("beforeExit", async () => {
  await prisma.$disconnect();
});
