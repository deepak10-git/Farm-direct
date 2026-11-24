'use strict';

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ---------------------------------------------------------------------------
// Helper: map user document to safe response object (no sensitive fields)
// Maps legacy 'customer' role to 'buyer' in responses
// ---------------------------------------------------------------------------
const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  phone: user.phone,
  role: user.role === 'customer' ? 'buyer' : user.role,
  ...(user.email && { email: user.email }),
  ...(user.location && { location: user.location }),
  ...(user.address && { address: user.address }),
  ...(user.preferredLanguage && { preferredLanguage: user.preferredLanguage }),
  createdAt: user.createdAt
});

// ---------------------------------------------------------------------------
// Helper: sign a JWT for the given user document
// Maps legacy 'customer' role to 'buyer' in JWT claims
// ---------------------------------------------------------------------------
const signToken = (user) => {
  const secret  = process.env.JWT_SECRET;
  const expires = process.env.JWT_EXPIRES_IN || '7d';

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  const effectiveRole = user.role === 'customer' ? 'buyer' : user.role;

  return jwt.sign(
    { id: user._id, role: effectiveRole },
    secret,
    { expiresIn: expires }
  );
};

// ---------------------------------------------------------------------------
// Helper: build MongoDB phone query supporting normalized & raw formats
// Preserves backward compatibility with existing accounts in database
// ---------------------------------------------------------------------------
const buildPhoneQuery = (rawInput) => {
  const trimmed = String(rawInput).trim();
  const normalized = User.normalizePhone ? User.normalizePhone(trimmed) : trimmed;
  const candidates = [normalized];
  const cleaned = trimmed.replace(/[\s\-\(\)\.]/g, '');
  if (cleaned && cleaned !== normalized && !candidates.includes(cleaned)) {
    candidates.push(cleaned);
  }
  if (trimmed !== normalized && !candidates.includes(trimmed)) {
    candidates.push(trimmed);
  }
  return candidates.length === 1 ? normalized : { $in: candidates };
};

// ---------------------------------------------------------------------------
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
// ---------------------------------------------------------------------------
const registerUser = async (req, res) => {
  const {
    name,
    fullName,
    email,
    password,
    phone,
    role,
    location,
    address,
    preferredLanguage
  } = req.body;

  // --- 1. Map frontend fullName to name & validate required fields ---
  const resolvedName = fullName !== undefined && String(fullName).trim() !== ''
    ? String(fullName).trim()
    : (name !== undefined ? String(name).trim() : '');

  const missing = [];
  if (!resolvedName) missing.push('fullName');
  if (!phone || String(phone).trim() === '') missing.push('phone');
  if (!password || String(password).trim() === '') missing.push('password');

  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Missing required field(s): ${missing.join(', ')}`
    });
  }

  // --- 2. Validate phone format and normalize Indian 10-digit number ---
  const rawPhone = String(phone).trim();
  const normalizedPhone = User.normalizePhone ? User.normalizePhone(rawPhone) : rawPhone;
  const phoneRegex = /^[+]?[0-9]{10,15}$/;
  if (!phoneRegex.test(normalizedPhone) && !phoneRegex.test(rawPhone.replace(/[\s\-\(\)\.]/g, ''))) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid phone number (at least 10 digits)'
    });
  }

  // --- 3. Validate password length (minimum 6 characters) ---
  if (String(password).length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long'
    });
  }

  // --- 4. Validate role — public registration permits only farmer and buyer ---
  const allowedPublicRoles = ['farmer', 'buyer'];
  if (role && !allowedPublicRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      message: `Invalid role. Public registration permits only: ${allowedPublicRoles.join(', ')}`
    });
  }

  // --- 5. Validate optional email format if provided ---
  let cleanEmail = null;
  if (email && String(email).trim() !== '') {
    cleanEmail = String(email).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }
  }

  let newUser = null;

  try {
    // --- 6. Pre-check for duplicate phone using normalized & raw variants ---
    const phoneQuery = buildPhoneQuery(rawPhone);
    const existingPhoneUser = await User.findOne({ phone: phoneQuery });
    if (existingPhoneUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this phone number already exists'
      });
    }

    // --- 7. Pre-check for duplicate email if provided ---
    if (cleanEmail) {
      const existingEmailUser = await User.findOne({ email: cleanEmail });
      if (existingEmailUser) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists'
        });
      }
    }

    // --- 8. Build user document (password hashed by pre-save hook) ---
    const userData = {
      name: resolvedName,
      password,
      phone: normalizedPhone,
      role: role || 'buyer',
      ...(cleanEmail && { email: cleanEmail }),
      ...(location && String(location).trim() !== '' && { location: String(location).trim() }),
      ...(address && String(address).trim() !== '' && { address: String(address).trim() }),
      ...(preferredLanguage && String(preferredLanguage).trim() !== '' && { preferredLanguage: String(preferredLanguage).trim() })
    };

    newUser = new User(userData);

    // --- 9. Sign JWT before persisting ---
    // Signing token before calling save() ensures that if JWT signing fails
    // (e.g. missing JWT_SECRET or invalid options), execution halts before
    // the document is ever persisted to MongoDB. This prevents leaving an
    // orphaned newly registered account behind in the database.
    const token = signToken(newUser);

    // --- 10. Persist user document to database ---
    await newUser.save();

    const safeUser = formatUserResponse(newUser);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: safeUser,
      data: safeUser,
      token
    });

  } catch (err) {
    // If newUser was persisted but an error occurred afterwards,
    // safely clean up ONLY this newly created document by its exact _id.
    // Existing accounts are never touched.
    if (newUser && !newUser.isNew && newUser._id) {
      try {
        await User.findByIdAndDelete(newUser._id);
      } catch (cleanupErr) {
        console.error('[registerUser] Cleanup failed:', cleanupErr.message);
      }
    }

    // Mongoose duplicate-key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || '';
      if (field === 'phone') {
        return res.status(409).json({
          success: false,
          message: 'An account with this phone number already exists'
        });
      }
      if (field === 'email') {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists'
        });
      }
      return res.status(409).json({
        success: false,
        message: 'A duplicate record already exists'
      });
    }

    // Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join('. ')
      });
    }

    // Unexpected server errors — log safely
    console.error('[registerUser] Registration failed');
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred. Please try again later.'
    });
  }
};

// ---------------------------------------------------------------------------
// @desc    Login an existing user
// @route   POST /api/auth/login
// @access  Public
// ---------------------------------------------------------------------------
const loginUser = async (req, res) => {
  const { phone, email, identifier, password } = req.body;

  // --- 1. Validate required password ---
  if (!password || String(password).trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Missing required field(s): password'
    });
  }

  // --- 2. Determine query by phone, email, or identifier ---
  let query = null;
  if (phone !== undefined && String(phone).trim() !== '') {
    const trimmed = String(phone).trim();
    if (trimmed.includes('@')) {
      query = { email: trimmed.toLowerCase() };
    } else {
      query = { phone: buildPhoneQuery(trimmed) };
    }
  } else if (email !== undefined && String(email).trim() !== '') {
    const trimmed = String(email).trim();
    if (!trimmed.includes('@') && /^[+]?[0-9\s\-().]{7,20}$/.test(trimmed)) {
      query = { phone: buildPhoneQuery(trimmed) };
    } else {
      query = { email: trimmed.toLowerCase() };
    }
  } else if (identifier !== undefined && String(identifier).trim() !== '') {
    const trimmed = String(identifier).trim();
    if (trimmed.includes('@')) {
      query = { email: trimmed.toLowerCase() };
    } else {
      query = { phone: buildPhoneQuery(trimmed) };
    }
  }

  if (!query) {
    return res.status(400).json({
      success: false,
      message: 'Missing required field(s): phone or email'
    });
  }

  try {
    // --- 3. Find user and explicitly select password ---
    const user = await User.findOne(query).select('+password');

    // --- 4. User not found or password mismatch ---
    // Return generic message to prevent username/phone enumeration
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // --- 5. Sign JWT ---
    const token = signToken(user);

    // --- 6. Return token and safe user details ---
    const safeUser = formatUserResponse(user);
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: safeUser,
      data: safeUser,
      token
    });

  } catch (err) {
    // Unexpected server errors — log safely
    console.error('[loginUser] Login failed');
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred. Please try again later.'
    });
  }
};

module.exports = { registerUser, loginUser };
