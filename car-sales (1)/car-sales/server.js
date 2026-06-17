require('dotenv').config();
const express      = require('express');
const mongoose     = require('mongoose');
const cors         = require('cors');
const path         = require('path');
const cookieParser = require('cookie-parser');

const carRoutes        = require('./routes/cars');
const authRoutes       = require('./routes/auth');
const messageRoutes    = require('./routes/messages'); // Підключаємо маршрути чату
const { attachUser }   = require('./middleware/auth');

const app  = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(cors({ credentials: true, origin: `http://localhost:${PORT}` }));
app.use(express.json());
app.use(cookieParser());       // must come before attachUser
app.use(attachUser);           // silently attach user to every request
app.use(express.static('public'));

// --- API Routes ---
app.use('/api/cars',  carRoutes);
app.use('/api/auth',  authRoutes);
app.use('/api/messages', messageRoutes); // Роутер для обробки повідомлень чату

// --- Page Routes ---
app.get('/admin',    (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/login',    (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/',         (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// --- Database + Server Start ---
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () =>
      console.log(`🚀 Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });