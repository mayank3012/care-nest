import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomInt } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import * as nodemailer from 'nodemailer';
import { SignInEmail } from 'src/templates/email/signInEmail';
import { UsersRepository } from 'src/data/users/users.repository';
import { UserDto } from 'src/dto/UserDto';
import * as jwt from 'jsonwebtoken';

// In real case use a repository (Prisma/TypeORM)
const otpStore: Map<
  string,
  { email: string; otp: string; expiry: Date }
> = new Map();

@Injectable()
export class AuthService {
  constructor(private usersRepository: UsersRepository) { }
  async sendOtp(email: string) {
    const otp = randomInt(100000, 999999).toString(); // 6-digit OTP
    const sessionId = uuidv4();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min expiry

    otpStore.set(sessionId, { email, otp, expiry });
    console.log(`OTP for ${email}: ${otp} (session: ${sessionId})`);
    // --- Send Email ---
    // const transporter = nodemailer.createTransport({
    //   host: 'smtp.gmail.com',
    //   port: 587,
    //   secure: false,
    //   auth: {
    //     user: process.env.MAIL_USER,
    //     pass: process.env.MAIL_PASS,
    //   },
    // });

    // await transporter.sendMail({
    //   from: `"Auth Service" <${process.env.MAIL_USER}>`,
    //   to: email,
    //   subject: 'Your OTP Code',
    //   text: `Your OTP code is ${otp}. It is valid for 10 minutes.`,
    //   html: SignInEmail.replace('{{OTP_CODE}}', otp).replace('{{email}}', email),
    // });

    return {
      sessionId,
      expiryTime: expiry,
    };
  }

  async verifyOtp(email: string, sessionId: string, otp: string) {
    const record = otpStore.get(sessionId);
    if (!record) throw new UnauthorizedException('Invalid session');

    const { otp: storedOtp, expiry } = record;

    if (new Date() > expiry) {
      otpStore.delete(sessionId);
      throw new UnauthorizedException('OTP expired');
    }

    if (otp !== storedOtp) {
      throw new UnauthorizedException('Invalid OTP');
    }

    // OTP valid → generate auth token (JWT)
    otpStore.delete(sessionId); // prevent reuse
    console.log(`OTP verified for ${email}`);
    let user = JSON.parse(JSON.stringify(await this.usersRepository.findByEmail(email)));
    if (!user) {
      const newUserDto = new UserDto();
      newUserDto.email = email;
      newUserDto.name = email.split('@')[0];
      newUserDto.isProfileCompleted = false;
      newUserDto.mobile = '';
      newUserDto.createdAt = new Date();
      newUserDto.updatedAt = new Date();
      const createdUser = await this.usersRepository.createUser(newUserDto);
      user = { ...newUserDto, userId: createdUser.userId }; // Simulate user object
    }
    const payload = { sub: user.userId, email: user.email };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '15m',
    });

    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
      expiresIn: '30d',
    });

    return { accessToken, refreshToken, user };
  }
}
