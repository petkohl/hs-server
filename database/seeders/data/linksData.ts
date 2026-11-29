import rawLinks from 'database/seeders/data/raw/links.json';
const date = new Date();

const links = [];

for (let i = 0; i < rawLinks.length; i++) {
  links.push({
    title: rawLinks[i].title,
    base_url: rawLinks[i].base_url,
    created_at: date,
    updated_at: date,
  });
}

export default links;
