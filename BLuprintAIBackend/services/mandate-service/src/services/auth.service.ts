import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import config from '../config';
import { BadRequestError, UnauthorizedError } from '../middleware/error.middleware';
import type { UserRole } from 'shared';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  coeScopeIds?: string[];
}

interface LoginInput {
  email: string;
  password: string;
}

interface GoogleUser {
  name: string;
  email: string;
  picture?: string;
  sub: string;
}

class AuthService {
  /**
   * Register a new user
   */
  async register(input: RegisterInput) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new BadRequestError('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(input.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        id: uuidv4(),
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
        status: 'active',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(input.name)}&background=0A84D0&color=fff`,
      },
    });

    // Assign COE scopes if provided
    if (input.coeScopeIds && input.coeScopeIds.length > 0) {
      await prisma.userCOEScope.createMany({
        data: input.coeScopeIds.map((coeId) => ({
          userId: user.id,
          coeId,
        })),
      });
    }

    // Generate tokens
    const { token, refreshToken } = this.generateTokens(user.id, user.email, user.role as UserRole);

    return {
      user: this.sanitizeUser(user),
      token,
      refreshToken,
    };
  }

  /**
   * Login with email and password
   */
  async login(input: LoginInput) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(input.password, user.passwordHash);

    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is active
    if (user.status !== 'active') {
      throw new UnauthorizedError('Account is inactive');
    }

    // Generate tokens
    const { token, refreshToken } = this.generateTokens(user.id, user.email, user.role as UserRole);

    return {
      user: this.sanitizeUser(user),
      token,
      refreshToken,
    };
  }

  /**
   * Login or register with Google
   */
  async googleLogin(googleUser: GoogleUser) {
    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email: googleUser.email },
    });

    if (!user) {
      // Create new user from Google profile
      user = await prisma.user.create({
        data: {
          id: uuidv4(),
          name: googleUser.name,
          email: googleUser.email,
          googleId: googleUser.sub,
          role: 'COE_COORDINATOR', // Default role for Google sign-in
          status: 'active',
          avatar: googleUser.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(googleUser.name)}&background=0A84D0&color=fff`,
        },
      });
    } else if (!user.googleId) {
      // Link Google account to existing user
      await prisma.user.update({
        where: { id: user.id },
        data: { googleId: googleUser.sub },
      });
    }

    // Check if user is active
    if (user.status !== 'active') {
      throw new UnauthorizedError('Account is inactive');
    }

    // Generate tokens
    const { token, refreshToken } = this.generateTokens(user.id, user.email, user.role as UserRole);

    return {
      user: this.sanitizeUser(user),
      token,
      refreshToken,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        coeScopes: {
          select: { coeId: true },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      ...this.sanitizeUser(user),
      coeScopeIds: user.coeScopes.map((s) => s.coeId),
    };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, config.jwt.secret) as {
        userId: string;
        email: string;
        role: UserRole;
      };

      const user = await this.getUserById(decoded.userId);

      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      const tokens = this.generateTokens(user.id, user.email, user.role as UserRole);

      return tokens;
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  /**
   * Generate JWT tokens
   */
  private generateTokens(userId: string, email: string, role: UserRole) {
    const payload = { userId, email, role };

    const token = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    } as SignOptions);

    const refreshToken = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.refreshExpiresIn,
    } as SignOptions);

    return { token, refreshToken };
  }

  /**
   * Remove sensitive fields from user object
   */
  private sanitizeUser(user: any) {
    const { passwordHash, googleId, ...sanitized } = user;
    return sanitized;
  }
}

export default new AuthService();