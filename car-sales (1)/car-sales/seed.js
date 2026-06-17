// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const Car = require('./models/Car');

// Перевіряємо, чи є MONGO_URI
if (!process.env.MONGO_URI) {
  console.error('❌ Помилка: MONGO_URI не знайдено у файлі .env');
  process.exit(1);
}

const carsToSeed = [
  {
    make: "Mercedes-Benz",
    model: "Atego 815",
    year: 2012,
    price: 18500,
    category: "commercial",
    mileage: 450000,
    engineVolume: 4.3,
    fuelType: "diesel",
    transmission: "manual",
    payload: 4500, // Вантажопідйомність 4.5 тонни
    bodyType: "Тент / Фургон",
    description: "Надійна комерційна вантажівка. Ідеальний стан для своїх років. Двигун 150 к.с., механічна коробка.",
    images: ["https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=800"], // Заглушка, бо знайти фото Atego важко
    isAvailable: true
  },
  {
    make: "Volkswagen",
    model: "Crafter",
    year: 2018,
    price: 22000,
    category: "commercial",
    mileage: 180000,
    engineVolume: 2.0,
    fuelType: "diesel",
    transmission: "manual",
    payload: 2500,
    bodyType: "Суцільнометалевий фургон",
    description: "Відмінний бус для вантажоперевезень. Є незначні нюанси по кузову, але технічно повністю справний (усунено часті проблеми з DPF та EGR).",
    images: ["https://images.unsplash.com/photo-1563804863-71ab52378f4b?auto=format&fit=crop&q=80&w=800"],
    isAvailable: true
  },
  {
    make: "Toyota",
    model: "RAV4",
    year: 2023,
    price: 34850, // Базова ціна для гібридної версії LE AWD
    category: "suv",
    mileage: 15000,
    engineVolume: 2.5,
    fuelType: "hybrid",
    transmission: "automatic",
    description: "Надійний кросовер. Дуже економний завдяки гібридній системі (витрата пального близько 40 mpg / 5.8 л на 100 км). Ідеальний для міста та подорожей.",
    images: ["https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&q=80&w=800"],
    isAvailable: true
  },
  {
    make: "Ford",
    model: "F-150 Tremor",
    year: 2024,
    price: 65000,
    category: "truck",
    mileage: 500,
    engineVolume: 5.0,
    fuelType: "petrol",
    transmission: "automatic",
    payload: 3000, // Вантажопідйомність з двигуном 5.0L V8
    bodyType: "Пікап",
    description: "Потужний американський пікап з 5.0-літровим двигуном V8 (400 к.с.). Максимальна комплектація, готовий до бездоріжжя.",
    images: ["https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&q=80&w=800"],
    isAvailable: true
  },
  {
    make: "BMW",
    model: "M5 CS (F90)",
    year: 2021, // Рік випуску M5 CS
    price: 135000,
    category: "passenger",
    mileage: 25000,
    engineVolume: 4.4,
    fuelType: "petrol",
    transmission: "automatic",
    description: "Спортивний седан преміум-класу. 4.4-літровий V8 твін-турбо, 635 к.с.. Автомобіль для тих, хто цінує швидкість та комфорт.",
    images: ["https://images.unsplash.com/photo-1555353540-64fd1b012958?auto=format&fit=crop&q=80&w=800"],
    isAvailable: true
  }
];

const seedDB = async () => {
  try {
    console.log('Підключення до MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Успішно підключено.');

    console.log('Очищення старої бази даних автомобілів...');
    await Car.deleteMany({});
    
    console.log('Додавання нових автомобілів...');
    await Car.insertMany(carsToSeed);
    console.log('✅ Автомобілі успішно додані!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Сталася помилка під час заповнення бази даних:', error);
    process.exit(1);
  }
};

seedDB();