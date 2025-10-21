const Joi = require('joi');

const kycSchema = Joi.object({
  fullName: Joi.string().min(3).max(100).required(),
  dateOfBirth: Joi.date().iso().less('now').optional(),
  address: Joi.object({
    line1: Joi.string().required(),
    line2: Joi.string().allow('', null),
    city: Joi.string().required(),
    state: Joi.string().required(),
    postalCode: Joi.string().required(),
    country: Joi.string().required()
  }).optional(),
  idNumber: Joi.string().alphanum().min(5).max(30).optional(),
  idDocRef: Joi.string().allow('', null),
  documents: Joi.array().items(Joi.string().uri().messages({ 'string.uri': 'documents must be URLs' })).default([]),
  status: Joi.string().valid('unverified', 'pending', 'verified', 'rejected').optional()
});

const boatSchema = Joi.object({
  name: Joi.string().min(2).required(),
  registrationNumber: Joi.string().min(3).required(),
  capacity: Joi.number().integer().min(1).required(),
  captainId: Joi.string().uuid().optional(),
  documents: Joi.array().items(Joi.string().uri()).default([]),
  verificationStatus: Joi.string().valid('unverified', 'pending', 'verified', 'rejected').default('pending')
});

const voyageSchema = Joi.object({
  boatId: Joi.string().uuid().required(),
  origin: Joi.string().required(),
  destination: Joi.string().required(),
  departureTime: Joi.date().iso().required(),
  arrivalTime: Joi.date().iso().greater(Joi.ref('departureTime')).required(),
  cargo: Joi.string().allow('', null)
});

module.exports = { kycSchema, boatSchema, voyageSchema };
