import { Company } from 'database/models/company';

import { sequelize } from '../../database/models';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get all companies
 * @route GET /api/v1/company
 * @access HR/Admin
 */
export const getAllCompanies = asyncHandler(async (req, res, next) => {
  const companies = await Company.scope('defaultScope').findAll();

  if (!companies) {
    return next(new ErrorResponse('Company could not be found', 404));
  }

  res.status(200).json(companies);
});

/**
 * Get companies for dropdown (simple list)
 * @route GET /api/v1/company/simple
 * @access Private
 */
export const getCompaniesSimple = asyncHandler(async (req, res, next) => {
  const companies = await Company.findAll({
    attributes: ['company_id', 'name'],
    order: [['name', 'ASC']],
  });

  if (!companies) {
    return next(new ErrorResponse('Companies could not be found', 404));
  }

  res.status(200).json(companies);
});

/**
 * Get company
 * @route GET /api/v1/company/:company_id
 * @access HR/Admin
 */
export const getCompany = asyncHandler(async (req, res, next) => {
  const { company_id } = req.params;
  const company = await Company.scope('defaultScope').findByPk(company_id);

  if (!company) {
    return next(new ErrorResponse('Company could not be found', 404));
  }

  res.status(200).json(company);
});

/**
 * Create company
 * @route POST /api/v1/company
 * @access HR
 */
export const createCompany = asyncHandler(async (req, res, next) => {
  const {
    name,
    presentation,
    logo_url,
    industry,
    website_url,
    founded_year,
    headquarters,
    social_media,
    mission,
    vision,
    values,
    culture,
    diversity_inclusion,
    revenue,
    number_of_employees,
    locations,
    career_page_url,
    employee_reviews,
    glassdoor_rating,
    indeed_rating,
    key_projects,
    products_services,
    awards,
    csr_initiatives,
    sustainability_practices,
    community_involvement,
    media_mentions,
    brand_reputation,
    market_position,
  } = req.body;

  const company = await Company.create({
    name,
    presentation,
    logo_url,
    industry,
    website_url,
    founded_year,
    headquarters,
    social_media,
    mission,
    vision,
    values,
    culture,
    diversity_inclusion,
    revenue,
    number_of_employees,
    locations,
    career_page_url,
    employee_reviews,
    glassdoor_rating,
    indeed_rating,
    key_projects,
    products_services,
    awards,
    csr_initiatives,
    sustainability_practices,
    community_involvement,
    media_mentions,
    brand_reputation,
    market_position,
  });

  res.status(201).json({ success: true, data: company });
});

/**
 * Update company
 * @route PUT /api/v1/company/:company_id
 * @access HR
 */
export const updateCompany = asyncHandler(async (req, res, next) => {
  const {
    presentation,
    name,
    logo_url,
    industry,
    website_url,
    founded_year,
    headquarters,
    social_media,
    mission,
    vision,
    values,
    culture,
    diversity_inclusion,
    revenue,
    number_of_employees,
    locations,
    career_page_url,
    employee_reviews,
    glassdoor_rating,
    indeed_rating,
    key_projects,
    products_services,
    awards,
    csr_initiatives,
    sustainability_practices,
    community_involvement,
    media_mentions,
    brand_reputation,
    market_position,
  } = req.body;

  const { company_id } = req.params;

  const company = await Company.update(
    {
      presentation,
      name,
      logo_url,
      industry,
      website_url,
      founded_year,
      headquarters,
      social_media,
      mission,
      vision,
      values,
      culture,
      diversity_inclusion,
      revenue,
      number_of_employees,
      locations,
      career_page_url,
      employee_reviews,
      glassdoor_rating,
      indeed_rating,
      key_projects,
      products_services,
      awards,
      csr_initiatives,
      sustainability_practices,
      community_involvement,
      media_mentions,
      brand_reputation,
      market_position,
    },
    { where: { company_id: parseInt(company_id) } }
  );

  if (!company[0]) {
    // Sequelize returns an array, the first element is the number of affected rows
    return next(new ErrorResponse('Company could not be updated', 400));
  }
  res.status(200).json({ success: true });
});

/**
 * Delete company
 * @route DELETE /api/v1/company/:company_id
 * @access HR
 */
// dazu muss  onDelete: 'CASCADE' in dem Modell hinterlegt werden, company daten bei payment sollten wir wahrscheinlich behalten wegen der Steuer
export const deleteCompany = asyncHandler(async (req, res, next) => {
  const { company_id } = req.params;

  const company = await Company.destroy({
    where: { company_id: parseInt(company_id) },
  });

  if (!company) {
    return next(new ErrorResponse('Company could not be deleted', 404));
  }

  res.status(200).json({ success: true });
});
