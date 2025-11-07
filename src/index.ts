import { config } from 'dotenv';
import { prisma } from './lib/prisma';
import * as scrapper from './scrapper';
import axios from 'axios';
import { fetchAbilityDetails } from './abilities/helper';

axios.defaults.headers.common['User-Agent'] = 'Dota-quiz-scrapper/1.0.0 (petre.cosmin1997@gmail.com)';
axios.defaults.headers.common['Accept-Encoding'] = 'gzip';

config();

// scrapper.saveHeroes().then(() => console.log('save heroes done'));
// scrapper.saveItems().then(() => console.log("save items done"));
// scrapper.uploadItemsMedia().then(() => console.log('upload items media done'));
// scrapper.uploadHeroesMedia().then(() => console.log('upload heroes media done'));

// fetchAbilityDetails().then((result) => {
//   console.log(result);
// });

process.on('beforeExit', async () => {
  await prisma.$disconnect();
});
