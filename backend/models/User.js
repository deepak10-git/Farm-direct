const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Normalizes Indian 10-digit phone numbers to a consistent 10-digit string.
 * Strips formatting characters (spaces, dashes, parentheses, dots).
 * Strips optional leading +91, 91, or 0 when followed by 10 digits.
 */
const normalizePhone = (phone) => {
  if (phone === undefined || phone === null) return phone;
  const str = String(phone).trim();
  const cleaned = str.replace(/[\s\-\(\)\.]/g, '');
  const match = cleaned.match(/^(?:\+91|91)?0?(\d{10})$/);
  if (match) {
    return match[1];
  }
  return cleaned;
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please enter a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
      set: normalizePhone
    },
    role: {
      type: String,
      enum: {
        values: ['farmer', 'buyer', 'customer', 'admin'],
        message: '{VALUE} is not a valid role'
      },
      default: 'buyer'
    },
    location: {
      type: String,
      trim: true
    },
    preferredLanguage: {
      type: String,
      trim: true,
      default: 'en'
    },
    address: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Pre-save middleware to hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method to compare candidate password with hashed password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
User.normalizePhone = normalizePhone;

module.exports = User;
