import { Injectable } from '@nestjs/common';
import { UsersRepository } from 'src/data/users/users.repository';
import { UserDto } from 'src/dto/UserDto';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) {}

    async findAll() {
        // Example: Find all users
        return this.usersRepository.findAll();
    }

    async findUserById(userId: number) {
        // Example: Find all users
        return await this.usersRepository.findById(userId);
    }

    async findUserByEmail(email: string) {
        // Example: Find all users
        return await this.usersRepository.findSeniorsByEmail(email);
    }

    async requestCaregiver(requesterId: number, seniorId: number) {
        return await this.usersRepository.requestCaregiver(requesterId, seniorId);
    }

    async createUser(data: UserDto) {
        // Example: Create a new user
        return this.usersRepository.createUser(data);
    }

    async updateUser(userId: number, data: UserDto) {
        // Update an existing user
        // First check if user exists
        const existingUser = await this.findUserById(userId);
        if (!existingUser) {
            throw new Error('User not found');
        }
        return this.usersRepository.updateUser(userId, data);
    }
}
