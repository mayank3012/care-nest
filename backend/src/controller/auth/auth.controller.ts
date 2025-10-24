import {
    Body,
    Controller,
    Post,
    BadRequestException,
    Res,
    Req,
    UnauthorizedException
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from 'src/services/auth/auth.service';
import * as jwt from 'jsonwebtoken';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    // Request OTP
    @Post('request-otp')
    async requestOtp(@Body('email') email: string) {
        if (!email) throw new BadRequestException('Email is required');

        const { sessionId, expiryTime } = await this.authService.sendOtp(email);

        return {
            message: 'OTP sent successfully',
            sessionId,
            expiryTime,
        };
    }

    // Verify OTP
    @Post('verify-otp')
    async verifyOtp(
        @Body('email') email: string,
        @Body('sessionId') sessionId: string,
        @Body('otp') otp: string,
        @Res() res: Response,
    ) {
        if (!sessionId || !otp)
            throw new BadRequestException('SessionId and OTP are required');

        const { accessToken, refreshToken, user } = await this.authService.verifyOtp(email, sessionId, otp);

        // Set cookies
        res.cookie('access_token', accessToken, {
            httpOnly: true,
            secure: false,  // true in production (HTTPS)
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, // 15 min
        });

        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });

        return res.json({success: true, message: 'Login successful', data: user });
    }

    @Post('logout')
    async logout(@Res() res: Response) {
        res.clearCookie('access_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });
        res.clearCookie('refresh_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });

        return res.json({ message: 'Logged out successfully' });
    }

    @Post('refresh')
    async refresh(@Req() req, @Res() res: Response) {
        const refreshToken = req.cookies?.refresh_token;
        if (!refreshToken) throw new UnauthorizedException('No refresh token');

        try {
            const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            const newAccessToken = jwt.sign(
                { sub: payload.sub, email: payload.email },
                process.env.JWT_SECRET,
                { expiresIn: '15m' },
            );

            res.cookie('access_token', newAccessToken, {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                maxAge: 15 * 60 * 1000,
            });

            return res.json({ message: 'Token refreshed' });
        } catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

}
