import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const prisma = new PrismaClient();

const CAMPUS_MAP = {
  l: 'lhr',
  i: 'isb',
  k: 'khi',
  p: 'pwr',
  m: 'mul',
  f: 'fsd'
};

const CAMPUS_EMAIL_REGEX = /^([likpmf])(\d{2})(\d{4})@(lhr|isb|khi|pwr|mul|fsd)\.nu\.edu\.pk$/i;

export function validateCampusEmail(email) {
  const normalized = email.trim().toLowerCase();
  const match = normalized.match(CAMPUS_EMAIL_REGEX);
  if (!match) {
    return { valid: false, error: 'Invalid university email. Expected format: L241234@lhr.nu.edu.pk (campuses: L, I, K, P, M, F)' };
  }
  const [, letter, yearStr, , domain] = match;
  if (CAMPUS_MAP[letter.toLowerCase()] !== domain) {
    return { valid: false, error: 'Campus initial does not match email domain.' };
  }
  const currentYearTwoDigits = new Date().getFullYear() % 100;
  const enrollYear = parseInt(yearStr, 10);
  if (enrollYear > currentYearTwoDigits) {
    return { valid: false, error: `Invalid enrollment year (${yearStr}). Cannot exceed current year (${currentYearTwoDigits}).` };
  }
  return { valid: true, email: normalized };
}

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(3, 'Password must be at least 3 characters'),
  displayName: z.string().min(2, 'Name must be at least 2 characters').optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  department: z.string().optional(),
  semester: z.union([z.string(), z.number()]).optional()
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export const register = async (req, res) => {
  try {
    const parseResult = registerSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const { email, password, displayName, name, department, semester } = parseResult.data;
    const resolvedName = (displayName || name || '').trim();
    if (resolvedName.length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters' });
    }

    const emailCheck = validateCampusEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.error });
    }

    // Check existing user
    const existing = await prisma.user.findUnique({ where: { email: emailCheck.email } });
    if (existing) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email: emailCheck.email,
        passwordHash,
        displayName: resolvedName,
        department: department || 'Computer Science',
        semester: semester ? String(semester) : '4th',
        isVerified: true
      }
    });

    const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_uniconnect_2026_capstone_flyrank';
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, displayName: user.displayName },
      secret,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        department: user.department,
        semester: user.semester,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Internal server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const { email, password } = parseResult.data;
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_uniconnect_2026_capstone_flyrank';
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, displayName: user.displayName },
      secret,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.displayName,
        displayName: user.displayName,
        username: user.username,
        email: user.email,
        department: user.department,
        semester: user.semester,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during login' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        department: true,
        semester: true,
        bio: true,
        role: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({
      user: {
        ...user,
        name: user.displayName
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user profile' });
  }
};
