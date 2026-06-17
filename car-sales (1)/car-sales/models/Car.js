const mongoose = require('mongoose');

const CarSchema = new mongoose.Schema(
  {
    // --- Core identification ---
    make: {
      type:     String,
      required: [true, 'Make is required'],
      trim:     true,
    },
    model: {
      type:     String,
      required: [true, 'Model is required'],
      trim:     true,
    },
    year: {
      type:     Number,
      required: true,
      min:      1900,
      max:      new Date().getFullYear() + 1, //обмеження в році 
    },

    // --- Pricing & availability ---
    price: {
      type:     Number,
      required: true,
      min:      0,
    },
    isAvailable: {
      type:    Boolean,
      default: true,
    },

    // --- Vehicle classification ---
    category: {
      type:    String,
      enum:    ['passenger', 'commercial', 'suv', 'minivan', 'truck', 'bus'],
      default: 'passenger',
    },

    // --- Mileage ---
    mileage: {
      type:    Number,
      default: 0,
      min:     0,
    },

    // --- Engine & drivetrain ---
    engineVolume: {
      type: Number,
    },
    fuelType: {
      type:    String,
      enum:    ['petrol', 'diesel', 'electric', 'hybrid', 'gas'],
      default: 'diesel',
    },
    transmission: {
      type:    String,
      enum:    ['manual', 'automatic', 'semi-automatic'],
      default: 'manual',
    },

    // --- Commercial-specific fields ---
    payload: {
      type:    Number,
      default: null,
    },
    bodyType: {
      type: String,
      trim: true,
    },

    // --- Description & media ---
    description: {
      type:      String,
      maxlength: 1000,
    },
    images: {
      type:    [String],
      default: [],
    },

    // --- Ownership (added for auth system) ---
    ownerId: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     'User',
      default: null,
    },
    ownerName: {
      type:    String,
      default: 'Admin',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Car', CarSchema);
