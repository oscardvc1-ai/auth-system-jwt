const express = require('express');

const {
  registerUser,
  loginUser,
  getProfile
} = require('../controllers/authController');

const protect = require('../middleware/authMiddleware');

const { limiteLogin, limiteRegistro } = require('../limites');

const router = express.Router();

router.post('/register', limiteRegistro, registerUser);
router.post('/login', limiteLogin, loginUser);
router.get('/profile', protect, getProfile);

module.exports = router;