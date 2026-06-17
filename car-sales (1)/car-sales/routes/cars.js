const express        = require('express');
const Car            = require('../models/Car');
const User           = require('../models/User'); // ДОДАНО: підключаємо модель користувача
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/cars — public, no auth required
router.get('/', async (req, res) => {
  try {
    const cars = await Car.find({ isAvailable: true }).sort({ createdAt: -1 });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cars', details: err.message });
  }
});

// POST /api/cars — logged-in users only
router.post('/', requireAuth, async (req, res) => {
  try {
    const car = new Car({
      ...req.body,
      ownerId:   req.user._id,
      ownerName: req.user.name,
    });
    const saved = await car.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: 'Validation failed', details: err.message });
  }
});

// DELETE /api/cars/:id — owner or admin only
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ error: 'Car not found' });

    const isOwner = car.ownerId?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Not authorised to delete this listing' });
    }

    await car.deleteOne();
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/cars/:id — owner or admin only
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ error: 'Car not found' });

    // Перевіряємо права: чи це власник, чи адмін
    const isOwner = car.ownerId?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Немає прав для редагування цього авто' });
    }

    // Оновлюємо дані
    const updatedCar = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedCar);
  } catch (err) {
    res.status(400).json({ error: 'Помилка оновлення', details: err.message });
  }
});

// ДОДАНО: POST /api/cars/:id/favorite — Додавання/Видалення лайків
router.post('/:id/favorite', requireAuth, async (req, res) => {
  try {
    const carId = req.params.id;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ error: 'Користувача не знайдено' });

    // Якщо масиву лайків ще немає, створюємо його
    if (!user.favorites) user.favorites = [];

    // Шукаємо, чи є вже це авто в обраних
    const index = user.favorites.indexOf(carId);
    if (index === -1) {
      user.favorites.push(carId); // Якщо немає — додаємо (лайк)
    } else {
      user.favorites.splice(index, 1); // Якщо є — забираємо (дизлайк)
    }

    await user.save(); // Зберігаємо оновленого користувача в БД
    res.json({ favorites: user.favorites }); // Відправляємо список назад на фронтенд
  } catch (err) {
    console.error('Помилка лайку:', err);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

module.exports = router;