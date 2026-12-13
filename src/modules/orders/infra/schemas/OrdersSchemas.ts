import { celebrate, Joi, Segments } from 'celebrate';

export const idParamsValidate = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
});

export const createOrderValidate = celebrate({
  [Segments.BODY]: Joi.object({
    customer_id: Joi.number().integer().positive().required(),

    product_id: Joi.number().integer().positive().required(),

    quantity: Joi.number().integer().positive().required(),
  }),
});
