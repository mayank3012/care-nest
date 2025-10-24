import { Injectable } from "@nestjs/common";
import { UserDto } from "src/dto/UserDto";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class UsersRepository {
    constructor(private prisma: PrismaService) {}
    async findAll() {
        // Example: Find all users
        return this.prisma.users.findMany();
    }

    async findByEmail(email: string) {
        // Get the start and end of today in the user's timezone
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const user = await this.prisma.users.findUnique({
            where: { email },
            include: {
                moods: {
                    where: {
                        logDate: {
                            gte: today,
                            lt: tomorrow
                        }
                    }
                }
            }
        });

        if (!user) return null;

        // Add isMoodLogged field based on whether there are any mood logs for today
        return {
            ...user,
            isMoodLogged: user.moods.length > 0
        };
    }

    async findById(id: number) {
        // Get the start and end of today in the user's timezone
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const user = await this.prisma.users.findUnique({
            where: { userId: id },
            include: {
                moods: {
                    where: {
                        logDate: {
                            gte: today,
                            lt: tomorrow
                        }
                    }
                },
                appointments:{
                    where:{
                        status:'scheduled'
                    },
                    orderBy:{
                        appointmentDate:"asc"
                    }                        
                }
            }
        });

        if (!user) return null;

        // Add isMoodLogged field based on whether there are any mood logs for today
        return {
            ...user,
            isMoodLogged: user.moods.length > 0
        };
    }

    async createUser(data: UserDto) {
        // Example: Create a new user
        return await this.prisma.users.create({
            data
        });
    }

    async updateUser(userId: number, data: UserDto) {
        // Update an existing user
        return await this.prisma.users.update({
            where: { userId },
            data
        });
    }
}