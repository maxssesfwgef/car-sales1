const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs'); // бібліотека для безпечного хешування паролів

// Створюємо схему для сутності "Користувач"
const UserSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
    },
    // гарантує шо не буде однакових пошт
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
    },
    // Пароль. select:false ховає його з результатів звичайних пошукових запитів для безпеки
    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: 6,
      select:    false, // never returned in queries by default
    },
    // Роль користувача в системі (звичайний юзер чи головний адмін)
    role: {
      type:    String,
      enum:    ['user', 'admin'],
      default: 'user',
    },
    // ДОДАНО: Масив для зберігання ID автомобілів, які лайкнув користувач
    favorites: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Car' 
    }]
  },
  { timestamps: true }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare plain text password with stored hash
UserSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', UserSchema);