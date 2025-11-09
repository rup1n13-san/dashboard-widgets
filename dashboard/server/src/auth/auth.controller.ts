import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  // NOTE: This microservice exposes a pure JSON API. Frontend handles UI.

  /**
   *
   * @param registerDto object
   * @returns send email verification and create later user
   */
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    const result = await this.authService.register(registerDto);
    return result;
  }

  @Get('verify-email')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(
    @Query() verifyEmailDto: VerifyEmailDto,
    @Res() res: Response,
  ) {
    await this.authService.verifyEmail(verifyEmailDto);
    // Redirect to frontend with success flag
    return res.redirect(
      `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?emailVerified=true`,
    );
  }

  /**
   *
   * @param resendVerificationDto object
   * @returns message for verification again
   */
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  async resendVerification(
    @Body() resendVerificationDto: ResendVerificationDto,
  ) {
    return await this.authService.resendVerificationEmail(
      resendVerificationDto,
    );
  }

  /**
   *
   * @param loginDto object
   * @returns token and user logged
   */
  @Post('login')
  @HttpCode(200)
  async login(@Body() loginDto: LoginDto) {
    const result = await this.authService.login(loginDto);
    return result;
  }

  /**
   *
   * @param user object
   * @returns all information for current user
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@CurrentUser() user: { sub: string }) {
    try {
      if (!user?.sub) {
        throw new UnauthorizedException('Invalid user token data');
      }

      const userId = user.sub;
      console.log('Fetching user profile for ID:', userId);

      // Charger les données fraîches de l'utilisateur depuis la base de données
      const freshUser = await this.usersService.findById(userId);

      if (!freshUser) {
        throw new NotFoundException('User not found');
      }

      return {
        user: freshUser,
        isAuthenticated: true,
      };
    } catch (error) {
      console.error('Error in getProfile:', error);
      throw error;
    }
  }

  // Password reset flows are triggered via email links; frontend will handle the views.

  /**
   *
   * @param forgotPasswordDto object that contains last email
   * @returns send reset password email and succes message
   */

  // Réinitialiser le mot de passe
  /**
   *
   * @param resetPasswordDto object that contain newPassword, password confirmation and token user
   * @returns change password in db and return succes message
   */
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout() {
    // Stateless JWT logout - frontend should simply drop token.
    return { message: 'Logged out' };
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin() {
    // Passport will redirect to Google
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: { user: any }, @Res() res: Response) {
    const result = await this.authService.oauthLogin(req.user);

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    return res.redirect(
      `${frontendUrl}/auth/success?token=${result.access_token}`,
    );
  }

  @Get('github')
  @UseGuards(AuthGuard('github'))
  githubLogin() {
    // Passport will redirect to GitHub
  }

  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  async githubCallback(@Req() req: { user: any }, @Res() res: Response) {
    const result = await this.authService.oauthLogin(req.user);
    return res.redirect(
      `${process.env.FRONTEND_URL}/auth/success?token=${result.access_token}`,
    );
  }

  @Get('microsoft')
  @UseGuards(AuthGuard('microsoft'))
  microsoftLogin() {
    // Passport will redirect to Microsoft
  }

  @Get('microsoft/callback')
  @UseGuards(AuthGuard('microsoft'))
  async microsoftCallback(@Req() req: { user: any }, @Res() res: Response) {
    const result = await this.authService.oauthLogin(req.user);
    return res.redirect(
      `${process.env.FRONTEND_URL}/auth/success?token=${result.access_token}`,
    );
  }
}
