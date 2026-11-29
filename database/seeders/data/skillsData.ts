import rawSkills from 'database/seeders/data/raw/skills.json';
const date = new Date();

const skillsData = [];

for (let i = 0; i < rawSkills.length; i++) {
  skillsData.push({
    title: rawSkills[i],
    created_at: date,
    updated_at: date,
  });
}

export default skillsData;
