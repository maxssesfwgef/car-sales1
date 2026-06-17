const jwt  = require('jsonwebtoken');
const User = require('../models/User');

//ідентифікація 
const attachUser = async (req, res, next) => {
  try {
    const token = req.cookies?.token; //шукаємо токен
    if (!token) {
      req.user = null; //нема токена
      return next();
    }
    //розшифровуємо токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
  } catch {
    req.user = null; // якшо токен не правильниц або просрочениц скидуємо його до гостя 
  }
  next();
};

// блоковання доступу для гостей 
const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Login required' });
  }
  next();
};

// блокування для всіх
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

module.exports = { attachUser, requireAuth, requireAdmin };
