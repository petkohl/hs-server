const date = new Date();
import languages from 'database/seeders/data/raw/languages.json';

const languagesData = [];
for (let i = 0; i < languages.length; i++) {
  languagesData.push({
    iso_code: languages[i].iso_code,
    title_de: languages[i].title_de,
    title_en: languages[i].title_en,
    created_at: date,
    updated_at: date,
  });
}

export default languagesData;
