const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { esTexto, esEmail, esContrasena, fallo } = require('../util');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!esTexto(name, 100) || !esEmail(email) || !esContrasena(password)) {
      return res.status(400).json({
        message: 'Check name and email. Password needs 10 characters or more.'
      });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        message: 'User already exists'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id)
    });
  } catch (error) {
    fallo(res, error);
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!esEmail(email) || !esTexto(password)) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = await User.findOne({ email });

    if (
      user &&
      await bcrypt.compare(
        password,
        user.password
      )
    ) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      });
    }

    res.status(401).json({
      message: 'Invalid credentials'
    });

  } catch (error) {
    fallo(res, error);
  }
};

const getProfile = async (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email
  });
};
module.exports = {
  registerUser,
  loginUser,
  getProfile
};