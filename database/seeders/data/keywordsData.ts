import rawKeywords from 'database/seeders/data/raw/keywords.json';
const date = new Date();

const keywordsData = [];

for (let i = 0; i < rawKeywords.length; i++) {
  keywordsData.push({
    title: rawKeywords[i],
    created_at: date,
    updated_at: date,
  });
}

export default keywordsData;
