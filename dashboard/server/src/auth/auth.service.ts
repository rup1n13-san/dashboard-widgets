import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
// src/auth/auth.service.ts

import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import { EmailService } from '../email/email.service';
import { UsersService } from '../users/users.service';
import { Provider } from '@prisma/client';

/**
 * AuthService handles all authentication logic
 * Adapté pour utiliser prismaClient au lieu de this.prisma directement
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Register new user with email/password
   * @returns JWT token and user object
   */
  async register(registerDto: RegisterDto) {
    // Vérifier que les mots de passe correspondent
    if (registerDto.password !== registerDto.confirmPassword) {
      throw new BadRequestException("Passwords don't match");
    }
    const user = await this.usersService.createLocalUser(
      registerDto.email,
      registerDto.username,
      registerDto.password,
    );

    // Create a verification token and send verification email
    const token = randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    await this.usersService.setVerificationToken(user.id, token, expires);
    await this.emailService.sendVerificationEmail(
      user.email,
      token,
      user.username,
    );

    this.logger.log(`User registered (verification sent): ${user.email}`);

    return { message: 'User registered. Verification email sent.' };
  }

  async verifyEmail({ token }: { token: string }) {
    const user = await this.usersService.verifyUserByToken(token);
    if (!user) throw new NotFoundException('Invalid or expired token');

    await this.emailService.sendWelcomeEmail(user.email, user.username);
    return { message: 'Email verified' };
  }

  async resendVerificationEmail({ email }: { email: string }) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new NotFoundException('User not found');

    const token = randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.usersService.setVerificationToken(user.id, token, expires);
    await this.emailService.sendVerificationEmail(
      user.email,
      token,
      user.username,
    );

    return { message: 'Verification email resent' };
  }

  /**
   * Login with email/password
   * @throws UnauthorizedException if credentials invalid
   */
  async login(loginDto: LoginDto) {
    const user = await this.usersService.validateLocalUser(
      loginDto.email,
      loginDto.password,
    );

    if (!user) {
      throw new UnauthorizedException('Incorrect email or password');
    }

    // Vérifier que l'email est vérifié (optionnel, décommenter si nécessaire)
    // if (!user.isEmailVerified) {
    //   throw new UnauthorizedException(
    //     'Please verify your email before logging in. A verification email has been sent to you.',
    //   );
    // }

    this.logger.log(`User logged in: ${user.email}`);
    return this.generateAuthResponse(user);
  }

  /**
   * OAuth login (called after successful OAuth validation by strategy)
   * User object is provided by Passport strategy
   */
  async oauthLogin(oauthUser: any) {
    const user = await this.usersService.findOrCreateOAuthUser(
      oauthUser.email,
      oauthUser.provider.toUpperCase(),
      oauthUser.providerId,
      oauthUser.username,
    );
    // Reuse your existing JWT response logic
    return this.generateAuthResponse(user);
  }

  /**
   * Validate JWT token
   * Used by other microservices to verify authentication
   */
  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        return { valid: false, user: null };
      }

      return {
        valid: true,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          provider: user.provider,
        },
      };
    } catch (error) {
      return { valid: false, user: null };
    }
  }

  /**
   * Generate JWT token and format auth response
   * @private
   */
  private generateAuthResponse(user: any) {
    // JWT payload (keep it minimal for performance)
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      provider: user.provider,
    };

    // Sign JWT with 7-day expiration
    const accessToken = this.jwtService.sign(payload);

    // Return token and sanitized user object (no password)
    return {
      access_token: accessToken,
      tokenType: 'Bearer',
      expiresIn: '7d',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        provider: user.provider,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
      },
    };
  }

  async loginUser(data: {
    email: string;
    password?: string;
    provider?: string;
    providerId?: string;
    username?: string;
  }) {
    const { email, password, provider, providerId, username } = data;

    if (password && !provider) {
      const user = await this.usersService.validateLocalUser(email, password);
      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      return this.generateAuthResponse(user);
    }

    if (provider && providerId) {
      const normalizedProvider = provider.toUpperCase() as Provider;
      const user = await this.usersService.findOrCreateOAuthUser(
        email,
        normalizedProvider,
        providerId,
        username,
      );

      return this.generateAuthResponse(user);
    }

    throw new BadRequestException('Invalid login request');
  }
}
