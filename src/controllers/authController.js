const bcrypt = require("bcryptjs");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");

const sendAuthResponse = (res, statusCode, user) => {
  res.status(statusCode).json({
    success: true,
    token: generateToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });
};

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError("Email is already registered", 409);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({ name, email, passwordHash });
  sendAuthResponse(res, 201, user);
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // passwordHash is hidden by default, so we ask for it explicitly
  const user = await User.findOne({ email }).select("+passwordHash");

  // Same message for "no user" and "wrong password" so attackers can't tell which emails exist
  const isMatch = user && (await bcrypt.compare(password, user.passwordHash));
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  sendAuthResponse(res, 200, user);
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const { _id, name, email } = req.user;
  res.json({ success: true, user: { id: _id, name, email } });
});

module.exports = { register, login, getMe };