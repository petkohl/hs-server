import rawInterests from 'database/seeders/data/raw/interests.json';
const date = new Date();

const interestsData = [];

for (let i = 0; i < rawInterests.length; i++) {
  interestsData.push({
    title: rawInterests[i],
    created_at: date,
    updated_at: date,
  });
}

export default interestsData;
