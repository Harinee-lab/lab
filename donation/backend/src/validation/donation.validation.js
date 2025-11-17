import Joi from 'joi';

export const donationCreateSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
  currency: Joi.string().default('INR'),
  message: Joi.string().allow('').max(500),
  organization: Joi.string().min(2).required()
});
