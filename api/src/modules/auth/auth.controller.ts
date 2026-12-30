import { Body, Controller, ForbiddenException, Get, Patch, Post, Query, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { StudentLoginDto, TeacherLoginDto, TeacherRegisterDto, UpdateProfileDto } from './dto/auth.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  private getCookieOptions() {
    const isSecure =
      this.configService.get<boolean>('cookieSecure') ||
      process.env.NODE_ENV === 'production';
    return {
      httpOnly: true,
      sameSite: isSecure ? ('none' as const) : ('lax' as const),
      path: '/',
      secure: isSecure,
    };
  }

  private setAuthCookie(res: Response, token: string) {
    res.cookie('mesophia_token', token, {
      ...this.getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  @Post('register')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async register(@Body() dto: TeacherRegisterDto) {
    const result = await this.authService.registerTeacher(dto);
    return {
      message: 'Teacher account created successfully.',
      user: result.user,
    };
  }

  @Post('login')
  async login(@Body() dto: TeacherLoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.loginTeacher(dto);
    this.setAuthCookie(res, result.accessToken);
    return result;
  }

  @Post('student-login')
  async studentLogin(@Body() dto: StudentLoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.loginStudent(dto);
    this.setAuthCookie(res, result.accessToken);
    return result;
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('mesophia_token', this.getCookieOptions());
    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: AuthUser) {
    return this.authService.getMe(user.userId);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(user.userId, dto);
  }

  @Get('google')
  async googleAuth(@Res() res: Response) {
    const clientId = this.configService.get<string>('google.clientId');
    const clientSecret = this.configService.get<string>('google.clientSecret');
    const callbackUrl = this.configService.get<string>('google.callbackUrl');
    const frontendUrl = this.configService.get<string>('frontendUrl') || 'http://localhost:3000';

    if (!clientId || !clientSecret || !callbackUrl) {
      return res.redirect(`${frontendUrl}/login?google_error=not_configured`);
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'select_account',
    });

    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string,
    @Query('error') oauthError: string,
    @Res() res: Response,
  ) {
    const frontendUrl = this.configService.get<string>('frontendUrl') || 'http://localhost:3000';
    if (oauthError || !code) {
      return res.redirect(`${frontendUrl}/login?google_error=access_denied`);
    }

    const clientId = this.configService.get<string>('google.clientId') || '';
    const clientSecret = this.configService.get<string>('google.clientSecret') || '';
    const callbackUrl = this.configService.get<string>('google.callbackUrl') || '';

    try {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: callbackUrl,
          grant_type: 'authorization_code',
        }),
      });
      if (!tokenRes.ok) {
        return res.redirect(`${frontendUrl}/login?google_error=token_exchange_failed`);
      }
      const tokenData: any = await tokenRes.json();

      const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      if (!profileRes.ok) {
        return res.redirect(`${frontendUrl}/login?google_error=profile_fetch_failed`);
      }
      const profile: any = await profileRes.json();
      if (!profile?.email) {
        return res.redirect(`${frontendUrl}/login?google_error=no_email`);
      }

      const result = await this.authService.loginWithGoogleProfile({
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.picture,
        googleId: profile.sub,
      });

      this.setAuthCookie(res, result.accessToken);
      return res.redirect(
        `${frontendUrl}/login?google_token=${encodeURIComponent(result.accessToken)}`,
      );
    } catch (err: any) {
      if (err instanceof ForbiddenException) {
        return res.redirect(`${frontendUrl}/login?error=not_authorized`);
      }
      return res.redirect(`${frontendUrl}/login?google_error=server_error`);
    }
  }
}
