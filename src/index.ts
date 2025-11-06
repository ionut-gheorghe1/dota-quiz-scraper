import { config } from "dotenv";
import { prisma } from "./lib/prisma";
import { exec, saveData, uploadMedia } from "./scrapper";
import axios from "axios";

axios.defaults.headers.common['User-Agent'] = 'Dota-quiz-scrapper/1.0.0 (petre.cosmin1997@gmail.com)';
axios.defaults.headers.common['Accept-Encoding'] = 'gzip';


config();

saveData();
// uploadMedia();

process.on("beforeExit", async () => {
  await prisma.$disconnect();
});
