import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

const createToken = (user, type = 'access') => {
  const payload = { sub: user.id, role: user.role, type };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: type === 'refresh' ? '30d' : env.jwtExpiresIn });
};

export class AuthService {
  static async register({ email, password, fullName }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw Object.assign(new Error('Email already exists'), { statusCode: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        role: 'PATIENT',
        isActive: true,
        emailVerificationToken: verificationToken,
      },
    });

    return {
      message: 'Registration successful. Please verify your email.',
      verificationToken,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
    };
  }

  static async verifyEmail(token) {
    const user = await prisma.user.findFirst({ where: { emailVerificationToken: token } });
    if (!user) {
      throw Object.assign(new Error('Invalid verification token'), { statusCode: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isEmailVerified: true, emailVerificationToken: null },
    });

    return { message: 'Email verified successfully' };
  }

  static async login({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }

    const accessToken = createToken(user, 'access');
    const refreshToken = createToken(user, 'refresh');
    await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, isEmailVerified: user.isEmailVerified },
    };
  }

  static async refreshToken(token) {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.type !== 'refresh') {
      throw Object.assign(new Error('Invalid refresh token'), { statusCode: 401 });
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.refreshToken !== token) {
      throw Object.assign(new Error('Refresh token revoked'), { statusCode: 401 });
    }

    const accessToken = createToken(user, 'access');
    const newRefreshToken = createToken(user, 'refresh');
    await prisma.user.update({ where: { id: user.id }, data: { refreshToken: newRefreshToken } });

    return { accessToken, refreshToken: newRefreshToken };
  }

  static async googleLogin({ token }) {
    const response = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
    });

    const { email, name, sub } = response.data;
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          fullName: name,
          googleId: sub,
          role: 'PATIENT',
          isEmailVerified: true,
        },
      });
    }

    const accessToken = createToken(user, 'access');
    const refreshToken = createToken(user, 'refresh');
    await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, isEmailVerified: user.isEmailVerified },
    };
  }

  static async forgotPassword(email) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { message: 'If the email exists, a reset link has been sent.' };

    const resetToken = crypto.randomBytes(32).toString('hex');
    await prisma.user.update({ where: { id: user.id }, data: { passwordResetToken: resetToken } });
    return { message: 'If the email exists, a reset link has been sent.', resetToken };
  }

  static async resetPassword(token, newPassword) {
    const user = await prisma.user.findFirst({ where: { passwordResetToken: token } });
    if (!user) throw Object.assign(new Error('Invalid reset token'), { statusCode: 400 });

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash, passwordResetToken: null } });
    return { message: 'Password reset successfully' };
  }
}
