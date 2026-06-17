const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { attachUser } = require('../middleware/auth');

// 1. ОТРИМАТИ СПИСОК УСІХ ДІАЛОГІВ (НОВЕ)
router.get('/dialogs/list', attachUser, async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const myId = req.user._id;

    // Шукаємо всі повідомлення з твоєю участю і "підтягуємо" імена з колекції User
    const messages = await Message.find({
      $or: [{ senderId: myId }, { receiverId: myId }]
    })
    .populate('senderId', 'name')
    .populate('receiverId', 'name')
    .sort({ createdAt: 1 });

    const dialogsMap = new Map();

    messages.forEach(msg => {
      // Визначаємо, хто "інший" співрозмовник
      const isSenderMe = msg.senderId._id.toString() === myId.toString();
      const otherUser = isSenderMe ? msg.receiverId : msg.senderId;

      if (otherUser) {
        const otherId = otherUser._id.toString();
        // Зберігаємо діалог (перезапишеться найновішим повідомленням завдяки сортуванню)
        dialogsMap.set(otherId, {
          userId: otherId,
          userName: otherUser.name || 'Користувач',
          lastMessage: msg.text,
          isMine: isSenderMe
        });
      }
    });

    const dialogsArray = Array.from(dialogsMap.values()).reverse();
    res.json(dialogsArray);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Помилка завантаження діалогів' });
  }
});

// 2. ОТРИМАТИ КОНКРЕТНИЙ ДІАЛОГ (Старе)
router.get('/:otherUserId', attachUser, async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const myId = req.user._id;
    const otherId = req.params.otherUserId;
    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: otherId },
        { senderId: otherId, receiverId: myId }
      ]
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Помилка чату' });
  }
});

// 3. ВІДПРАВИТИ ПОВІДОМЛЕННЯ (Старе)
router.post('/', attachUser, async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { receiverId, text } = req.body;
    const msg = await Message.create({ senderId: req.user._id, receiverId, text });
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ error: 'Помилка відправки' });
  }
});

module.exports = router;