import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/userRepository.js';

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export const authService = {
  async register({ username, email, password }) {
    if (!username || !email || !password) {
      throw Object.assign(new Error('Username, email, and password are required'), { status: 400 });
    }
    if (userRepository.findByEmail(email)) {
      throw Object.assign(new Error('Email already registered'), { status: 409 });
    }
    if (userRepository.findByUsername(username)) {
      throw Object.assign(new Error('Username already taken'), { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = userRepository.create({ username, email, passwordHash });
    const token = signToken(user);

    return { user, token };
  },

  async login({ email, password }) {
    if (!email || !password) {
      throw Object.assign(new Error('Email and password are required'), { status: 400 });
    }

    const userRecord = userRepository.findByEmail(email);
    if (!userRecord) {
      throw Object.assign(new Error('Invalid email or password'), { status: 401 });
    }

    const valid = await bcrypt.compare(password, userRecord.password_hash);
    if (!valid) {
      throw Object.assign(new Error('Invalid email or password'), { status: 401 });
    }

    const user = userRepository.findById(userRecord.id);
    const token = signToken(user);

    return { user, token };
  },

  getProfile(userId) {
    const user = userRepository.findById(userId);
    if (!user) {
      throw Object.assign(new Error('User not found'), { status: 404 });
    }
    const badges = userRepository.getBadges(userId);
    return { ...user, badges };
  }
};
