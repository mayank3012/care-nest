import { Module } from '@nestjs/common';
import { AuthController } from 'src/controller/auth/auth.controller';
import { UsersRepository } from 'src/data/users/users.repository';
import { AuthService } from 'src/services/auth/auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, UsersRepository],
})
export class AuthModule {}
