import { Body, Controller, Get, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto'
import { Request, Response } from 'express';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken } = await this.authService.login(body);

    res.cookie('refresh_token', refreshToken, this.getRefreshCookieOptions());

    return { accessToken };
  }

  @Post('register')
  async register(
    @Body() body: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken } = await this.authService.register(body);

    res.cookie('refresh_token', refreshToken, this.getRefreshCookieOptions());

    return { accessToken };
  }

  @Post('refresh-token')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refresh_token;

    const { accessToken, refreshToken: newRefreshToken } =
      await this.authService.refresh(refreshToken);

    res.cookie('refresh_token', newRefreshToken, this.getRefreshCookieOptions());

    return { accessToken };
  }

  @Get('verify-email')
  verifyEmail(@Query('token') token: string) {
    return this.authService.verifyEmail(token);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req) {
    return this.authService.me(req.user.email);
  }
  
  @Get('health')
  health() {
    return { status: 'ok' };
  }

  private getRefreshCookieOptions() {
    const isProd = process.env.NODE_ENV === 'production';

    return {
      httpOnly: true,
      secure: isProd,                    // true on HTTPS
      sameSite: isProd ? 'none' : 'lax', // if Angular and API are on different sites in prod -> 'none'
      path: '/auth',                     // cookie only sent to /auth/*
      maxAge: 7 * 24 * 60 * 60 * 1000,
    } as const;
  }
}
