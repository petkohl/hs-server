import citiesData from 'database/seeders/data/raw/cities.json';
const date = new Date();

const generateCities = (count) => {
  const cities = [];
  for (let i = 0; i < count; i++) {
    cities.push({
      city: citiesData[i].name,
      longitude: citiesData[i].long,
      latitude: citiesData[i].lat,
      zip: citiesData[i].zip,
      created_at: date,
      updated_at: date,
    });
  }
  return cities;
};

export default generateCities;
