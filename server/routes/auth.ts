import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { db } from '../db';
import { requireAuth, signToken, type AuthRequest } from '../middleware/auth';
import { sanitizeText, validateEmail } from '../utils/marketplace';

const router = Router();

router.post('/register', (req, res) => {
  const name = sanitizeText(req.body?.name, 80);
  const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) {
    res.status(400).json({ error: 'Name must be at least 2 characters.' });
    return;
  }
  const emailError = validateEmail(emailRaw);
  if (emailError) {
    res.status(400).json({ error: emailError });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(emailRaw);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(name, emailRaw, passwordHash);

  const user = { id: Number(result.lastInsertRowid), name, email: emailRaw };
  const token = signToken(user);

  res.status(201).json({ token, user });
});

router.post('/login', (req, res) => {
  const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const emailError = validateEmail(emailRaw);
  if (emailError || !password) {
    res.status(400).json({ error: 'Please enter both a valid email and password.' });
    return;
  }

  const row = db
    .prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?')
    .get(emailRaw) as { id: number; name: string; email: string; password_hash: string } | undefined;

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const user = { id: row.id, name: row.name, email: row.email };
  const token = signToken(user);
  res.json({ token, user });
});

router.get('/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

export default router;
