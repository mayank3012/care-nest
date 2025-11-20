import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './modules/users.module';
import { AuthModule } from './modules/auth.module';
import { MoodLogsModule } from './modules/moodLogs.module';
import { GeminiModule } from './modules/gemini.module';
import { GamesModule } from './modules/games.module';
import { AppointmentsModule } from './modules/appointments.module';
import { MedicineRemindersModule } from './modules/medicineReminders.module';
import { DashboardModule } from './modules/dashboard.module';
import { CaregiverRequestsModule } from './modules/caregiverRequests.module';
import { AlertsModule } from './modules/alerts.module';
    
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
    MoodLogsModule,
    GamesModule,
    GeminiModule,
    AppointmentsModule,
    MedicineRemindersModule,
    DashboardModule,
    CaregiverRequestsModule,
    AlertsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
