const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  const no = () => res.status(401).json({ message: 'Not authorized' });
  if (tipo !== 'Bearer' || !token) return no();

  let id;
  try {
    ({ id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }));
  } catch {
    return no();
  }

  req.user = await User.findById(id).select('-password');
  if (!req.user) return no(); // usuario borrado: la sesión ya no vale
  next();
};

module.exports = protect;