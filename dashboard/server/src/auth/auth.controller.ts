import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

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
  async verifyEmail(@Query() verifyEmailDto: VerifyEmailDto) {
    return await this.authService.verifyEmail(verifyEmailDto);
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
    return await this.authService.loginUser({
      email: loginDto.email,
      password: loginDto.password,
    });
  }

  /**
   *
   * @param user object
   * @returns all information for current user
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  getProfile(@CurrentUser() user: any) {
    return {
      user,
    };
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

  // @Get('google/callback')
  // @UseGuards(AuthGuard('google'))
  // async googleCallback(@Req() req: any, @Res() res: Response) {
  //   const result = await this.authService.oauthLogin(req.user);
  //   // return res.redirect(
  //   //   `${process.env.FRONTEND_URL}/auth/success?token=${result.access_token}`,
  //   // );
  //   return result;
  // }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: any, @Res() res: Response) {
    const { email, username, providerId , provider} = req.user;
    console.log(email, username, providerId, provider);
    const result = await this.authService.loginUser({
      email,
      provider,
      providerId,
      username,
    });
    return res.json(result);
  }

  @Get('github')
  @UseGuards(AuthGuard('github'))
  githubLogin() {
    // Passport will redirect to GitHub
  }

  // @Get('github/callback')
  // @UseGuards(AuthGuard('github'))
  // async githubCallback(@Req() req: any, @Res() res: Response) {
  //   const result = await this.authService.oauthLogin(req.user);
  //   // return res.redirect(
  //   //   `${process.env.FRONTEND_URL}/auth/success?token=${result.access_token}`,
  //   // );
  //   return result;
  // }

  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  async githubCallback(@Req() req: any, @Res() res: Response) {
    const { email, username, id } = req.user;
    const result = await this.authService.loginUser({
      email,
      provider: 'GITHUB',
      providerId: id,
      username,
    });
    return res.json(result);
  }
}
