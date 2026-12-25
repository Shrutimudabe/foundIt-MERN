import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const tokenFor = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export async function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: 'Name, email and password are required'
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: 'Password must be at least 8 characters'
    });
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({
      message: 'Enter a valid email address'
    });
  }

  if (await User.exists({ email: email.toLowerCase() })) {
    return res.status(409).json({
      message: 'Email is already registered'
    });
  }

  // The User model's pre-save hook hashes the password.
  const user = await User.create({ name, email, password });

  res.status(201).json({
    token: tokenFor(user.id),
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({
    email: email?.toLowerCase()
  }).select('+password');

  if (!user || !await bcrypt.compare(password || '', user.password)) {
    return res.status(401).json({
      message: 'Invalid email or password'
    });
  }

  res.json({
    token: tokenFor(user.id),
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
}

export function me(req, res) {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email
    }
  });
}