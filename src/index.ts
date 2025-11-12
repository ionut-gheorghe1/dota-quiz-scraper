import { config } from 'dotenv';
import { prisma } from './lib/prisma';
import axios from 'axios';

axios.defaults.headers.common['User-Agent'] = 'Dota-quiz-scrapper/1.0.0 (petre.cosmin1997@gmail.com)';
axios.defaults.headers.common['Accept-Encoding'] = 'gzip';

config();

// scrapper.saveHeroes().then(() => console.log('save heroes done'));
// scrapper.saveItems().then(() => console.log('save items done'));
// scrapper.saveAbilities().then(() => console.log('save abilities done'));

// scrapper.uploadHeroes().then(() => console.log('upload heroes done'));
// scrapper.uploadItems().then(() => console.log('upload items done'));
// scrapper.uploadAbilities().then(() => console.log('upload abilities done'));

// scrapper.uploadAllData().then(() => console.log('upload all data done'));

process.on('beforeExit', async () => {
  await prisma.$disconnect();
});
