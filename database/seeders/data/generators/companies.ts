const companyData = [
  {
    name: 'Mercedes-Benz AG',
    presentation: 'Megacorp - leading in various industries.',
    logo_url: 'https://example.com/logo1.png',
    industry: 'Conglomerate',
    website_url: 'https://megacorp.com',
    founded_year: 1980,
    headquarters: 'New York, NY',
    social_media: JSON.stringify({
      linkedin: 'https://linkedin.com/company/megacorp',
      twitter: 'https://twitter.com/megacorp',
    }),
    mission: 'To lead and innovate across multiple sectors.',
    vision: 'A diversified future.',
    values: 'Integrity, Excellence, Innovation',
    culture: 'Dynamic and inclusive',
    diversity_inclusion: 'Committed to diversity and inclusion',
    revenue: '10 Billion USD',
    number_of_employees: 50000,
    locations: JSON.stringify([
      { city: 'New York', country: 'USA' },
      { city: 'London', country: 'UK' },
    ]),
    career_page_url: 'https://megacorp.com/careers',
    employee_reviews: JSON.stringify([
      { review: 'Great place to work!', rating: 5 },
      { review: 'Innovative environment', rating: 4.5 },
    ]),
    glassdoor_rating: 4.5,
    indeed_rating: 4.3,
    key_projects: JSON.stringify([
      {
        project: 'Renewable Energy',
        description: 'Leading in renewable energy solutions',
      },
      { project: 'AI Development', description: 'Advanced AI solutions' },
    ]),
    products_services: JSON.stringify([
      { product: 'Tech Gadget', service: 'Gadget Service' },
    ]),
    awards: JSON.stringify([{ award: 'Best Company 2023', year: 2023 }]),
    csr_initiatives: JSON.stringify([
      {
        initiative: 'Green Tech',
        description: 'Sustainable tech solutions',
      },
    ]),
    sustainability_practices: JSON.stringify([
      {
        practice: 'Renewable Energy',
        description: 'Using renewable energy sources',
      },
    ]),
    community_involvement: JSON.stringify([
      {
        involvement: 'Tech for Schools',
        description: 'Providing tech for education',
      },
    ]),
    media_mentions: JSON.stringify([
      {
        mention: 'Tech Magazine',
        description: 'Featured in Tech Magazine',
      },
    ]),
    brand_reputation: 4.8,
    market_position: 'Top conglomerate company',
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    name: 'Mercedes-Benz Group AG',
    presentation:
      'Astro Dynamics - pushing the boundaries of space technology.',
    logo_url: 'https://example.com/logo2.png',
    industry: 'Aerospace',
    website_url: 'https://astrodynamics.com',
    founded_year: 1990,
    headquarters: 'Houston, TX',
    social_media: JSON.stringify({
      linkedin: 'https://linkedin.com/company/astrodynamics',
      twitter: 'https://twitter.com/astrodynamics',
    }),
    mission: 'To explore and innovate in aerospace technology.',
    vision: 'Expanding the frontiers of space.',
    values: 'Innovation, Integrity, Excellence',
    culture: 'Explorative and inclusive',
    diversity_inclusion: 'Committed to diversity and inclusion',
    revenue: '5 Billion USD',
    number_of_employees: 20000,
    locations: JSON.stringify([
      { city: 'Houston', country: 'USA' },
      { city: 'Cape Canaveral', country: 'USA' },
    ]),
    career_page_url: 'https://astrodynamics.com/careers',
    employee_reviews: JSON.stringify([
      { review: 'Amazing place for space enthusiasts!', rating: 5 },
      { review: 'Cutting-edge technology', rating: 4.5 },
    ]),
    glassdoor_rating: 4.6,
    indeed_rating: 4.4,
    key_projects: JSON.stringify([
      {
        project: 'Mars Rover',
        description: 'Next-gen rover for Mars exploration',
      },
      {
        project: 'Satellite Launch',
        description: 'Advanced satellite launch systems',
      },
    ]),
    products_services: JSON.stringify([
      { product: 'Rocket Engines', service: 'Engine Maintenance' },
    ]),
    awards: JSON.stringify([{ award: 'Aerospace Innovator 2023', year: 2023 }]),
    csr_initiatives: JSON.stringify([
      {
        initiative: 'Space Education',
        description: 'Educational programs in space science',
      },
    ]),
    sustainability_practices: JSON.stringify([
      {
        practice: 'Reusable Rockets',
        description: 'Developing reusable rocket technology',
      },
    ]),
    community_involvement: JSON.stringify([
      {
        involvement: 'STEM Outreach',
        description: 'Promoting STEM education',
      },
    ]),
    media_mentions: JSON.stringify([
      { mention: 'Space News', description: 'Featured in Space News' },
    ]),
    brand_reputation: 4.7,
    market_position: 'Leading aerospace company',
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    name: 'Accumotive GmbH & Co. KG',
    presentation: 'Realtekk - revolutionizing the real estate industry.',
    logo_url: 'https://example.com/logo3.png',
    industry: 'Real Estate',
    website_url: 'https://realtekk.com',
    founded_year: 2005,
    headquarters: 'Los Angeles, CA',
    social_media: JSON.stringify({
      linkedin: 'https://linkedin.com/company/realtekk',
      twitter: 'https://twitter.com/realtekk',
    }),
    mission: 'To innovate and lead in real estate solutions.',
    vision: 'Transforming real estate for the modern world.',
    values: 'Trust, Innovation, Excellence',
    culture: 'Dynamic and customer-focused',
    diversity_inclusion: 'Committed to diversity and inclusion',
    revenue: '3 Billion USD',
    number_of_employees: 10000,
    locations: JSON.stringify([
      { city: 'Los Angeles', country: 'USA' },
      { city: 'New York', country: 'USA' },
    ]),
    career_page_url: 'https://realtekk.com/careers',
    employee_reviews: JSON.stringify([
      { review: 'Innovative and supportive environment!', rating: 4.8 },
      { review: 'Great work-life balance', rating: 4.5 },
    ]),
    glassdoor_rating: 4.4,
    indeed_rating: 4.3,
    key_projects: JSON.stringify([
      {
        project: 'Smart Buildings',
        description: 'Developing smart building technology',
      },
      {
        project: 'Eco-friendly Estates',
        description: 'Sustainable real estate solutions',
      },
    ]),
    products_services: JSON.stringify([
      { product: 'Real Estate App', service: 'App Support' },
    ]),
    awards: JSON.stringify([
      { award: 'Real Estate Innovator 2023', year: 2023 },
    ]),
    csr_initiatives: JSON.stringify([
      {
        initiative: 'Affordable Housing',
        description: 'Providing affordable housing solutions',
      },
    ]),
    sustainability_practices: JSON.stringify([
      {
        practice: 'Green Buildings',
        description: 'Developing environmentally friendly buildings',
      },
    ]),
    community_involvement: JSON.stringify([
      {
        involvement: 'Community Development',
        description: 'Supporting community development projects',
      },
    ]),
    media_mentions: JSON.stringify([
      {
        mention: 'Real Estate Times',
        description: 'Featured in Real Estate Times',
      },
    ]),
    brand_reputation: 4.6,
    market_position: 'Top real estate company',
    created_at: new Date(),
    updated_at: new Date(),
  },
];

export default companyData;
