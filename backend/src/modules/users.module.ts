import { Module } from '@nestjs/common';
import { UsersController } from '../controller/users/users.controller';
import { UsersService } from '../services/users/users.service';
import { UsersRepository } from '../data/users/users.repository';

@Module({
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
})
export class UsersModule {}
