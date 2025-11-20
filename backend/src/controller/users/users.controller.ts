import { Body, Controller, Get, Post, Req, UseGuards, Param } from '@nestjs/common';
import { UserDto } from 'src/dto/UserDto';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';
import { UsersService } from 'src/services/users/users.service';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get()
    async findAll() {
        // Example: Find all users
        return this.usersService.findAll();
    }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    async getProfile(@Req() req) {
        if (!req?.user?.sub) return null;
        const user = await this.usersService.findUserById(req.user.sub);
        return {user}; // ✅ decoded JWT payload
    }

    @UseGuards(JwtAuthGuard)
    @Post('request-caregiver')
    async requestCaregiver(@Req() req, @Body() body: { seniorId: number }) {
        const requesterId = req.user.sub;
        return await this.usersService.requestCaregiver(requesterId, body.seniorId);
    }

    @Get(':id')
    async getUserById(@Param('id') id: string) {
        const numericId = Number(id);
        if (isNaN(numericId) || numericId <= 0) {
            return { user: null };
        }
        const user = await this.usersService.findUserById(numericId);
        return { user };
    }

    @UseGuards(JwtAuthGuard)
    @Post("getUserByEmail")
    async getUserEmail(@Body() body: {email:string}) {
        try{
        const {email} = body
        // console.log("user:"+email);
        // if (!email) {
        //     return { user: null };
        // }
        const user = await this.usersService.findUserByEmail(email);
        return { user };
        } catch (error) {
            console.log(error);
        }
    }


    @Post()
    async createUser(@Body() userDto: UserDto) {
        // Example: Create a new user
        return this.usersService.createUser(userDto);
    }

    @Post('update')
    @UseGuards(JwtAuthGuard)
    async updateUser(@Req() req, @Body() userDto: UserDto) {
        try {
            userDto.isProfileCompleted = true; // Mark profile as completed
            userDto.updatedAt = new Date();
            const userId = req.user.sub; // Get the user ID from the JWT token
            return await this.usersService.updateUser(userId, userDto);
        } catch (error) {
            throw error;
        }
    }
}
