const { rateLimit } = require('express-rate-limit');

const base = { windowMs: 15 * 60 * 1000, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Try again later.' } };
module.exports = {
  limiteLogin: rateLimit({ ...base, limit: 10, skipSuccessfulRequests: true }),
  limiteRegistro: rateLimit({ ...base, limit: 5 }),
  limiteGeneral: rateLimit({ ...base, limit: 500 })
};
