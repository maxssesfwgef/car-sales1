require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Підключено до бази даних.');

    // Перевіряємо, чи вже є такий email
    const existingAdmin = await User.findOne({ email: 'admin@carsales.com' });
    if (existingAdmin) {
      console.log('⚠️ Адміністратор з email admin@carsales.com вже існує!');
      process.exit(0);
    }

    const admin = new User({
      name: 'Головний Адмін',
      email: 'admin@carsales.com',
      password: 'adminpassword123', // Надійний пароль
      role: 'admin' // Даємо права адміністратора
    });

    await admin.save();
    console.log('✅ Акаунт адміністратора успішно створено!');
    console.log('📧 Email: admin@carsales.com');
    console.log('🔑 Пароль: adminpassword123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Помилка:', err);
    process.exit(1);
  }
};

createAdmin();