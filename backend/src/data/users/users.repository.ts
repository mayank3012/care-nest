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

    async findSeniorsByEmail(email: string) {
        // Get the start and end of today in the user's timezone
        const user = await this.getUser({ email, role: 'senior' });

        if (!user) return null;

        return user;
    }

    async findByEmail(email: string) {
        // Get the start and end of today in the user's timezone
        const user = await this.getUser({ email });

        if (!user) return null;

        // Add isMoodLogged field based on whether there are any mood logs for today
        return user;
    }

    async findById(id: number) {
        // Validate id before using in Prisma query to avoid runtime errors
        if (typeof id !== 'number' || isNaN(id) || id <= 0) {
            return null;
        }

        const user = await this.getUser({ userId: id });

        if (!user) return null;

        // Add isMoodLogged field based on whether there are any mood logs for today
        return user;
    }

    async getUser(obj:any){
        // Include moods for the last 7 days, appointments (scheduled), games, medicines and seniors
        const now = new Date();
        const start7 = new Date(now);
        start7.setHours(0, 0, 0, 0);
        start7.setDate(start7.getDate() - 6); // last 7 days (including today)

        const user = await this.prisma.users.findUnique({
            where: obj,
            include: {
                moods: {
                    where: {
                        logDate: {
                            gte: start7,
                            lte: now
                        }
                    },
                    orderBy: { logDate: 'asc' }
                },
                appointments: {
                    where: {
                        status :'scheduled'
                    },
                    orderBy: { appointmentDate: 'asc' }
                },
                games: {
                    orderBy: { playedAt: 'desc' }
                },
                medicineReminders: {
                    where: {
                        endDate: {
                            gte: now,
                        }
                    }
                },
                seniors: true
            }
        });

        if (!user) return null;

        if(user.moods.length === 0) {
            return {
                ...user,
                isMoodLogged: false
            };
        }
        console.log(user.moods);
        const today = new Date();
        console.log(today);
        const isMoodLoggedToday = user.moods.some((m: any) => {
            const d = new Date(m.logDate);
            return d.getFullYear() === today.getFullYear() &&
               d.getMonth() === today.getMonth() &&
               d.getDate() === today.getDate();
        });
        console.log(isMoodLoggedToday);
        return {
            ...user,
            isMoodLogged: isMoodLoggedToday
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

    async requestCaregiver(requesterId: number, seniorId: number) {
        // Create caregiver request record
        const request = await this.prisma.caregiverRequests.create({
            data: {
                requesterId,
                seniorId,
            }
        });

        // Create an alert for the senior notifying about caregiver request
        const requester = await this.prisma.users.findUnique({ where: { userId: requesterId } });
        const message = `${requester?.name || 'A user'} has requested to be your caregiver.`;
        await this.prisma.alerts.create({
            data: {
                userId: seniorId,
                type: 'system',
                message,
            }
        });

        return request;
    }
}
