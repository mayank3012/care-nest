import { Injectable } from '@nestjs/common';
import { MedicineRemindersService } from 'src/services/medicineReminders/medicineReminders.service';
import { AppointmentsService } from 'src/services/appointments/appointments.service';
import { GamesService } from 'src/services/games/games.service';

@Injectable()
export class DashboardService {
  constructor(
    private medicineService: MedicineRemindersService,
    private appointmentsService: AppointmentsService,
    private gamesService: GamesService,
  ) {}

  async getUserLogs(userId: number) {
    const [medicineEvents, appointments, games] = await Promise.all([
      this.medicineService.getEventsByUserId(userId),
      this.appointmentsService.getAppointmentsByUserId(userId),
      this.gamesService.getUserGames(userId),
    ]);

    // normalize into timeline entries
    const entries: Array<any> = [];

    for (const me of medicineEvents) {
      entries.push({
        type: 'medicine',
        subtype: me.type,
        timestamp: me.eventAt,
        medicineId: me.medicineId,
        medicineName: me.medicine?.medicineName,
        dosage: me.medicine?.dosage,
        note: me.note,
      });
    }

    for (const ap of appointments) {
      entries.push({
        type: 'appointment',
        subtype: ap.status,
        timestamp: ap.updatedAt || ap.appointmentDate,
        appointmentId: ap.id,
        appointmentName: ap.name,
        appointmentType: ap.type,
        appointmentDate: ap.appointmentDate,
      });
    }

    for (const g of games) {
      entries.push({
        type: 'game',
        subtype: g.gameType,
        timestamp: g.playedAt,
        gameId: g.gameId,
        score: g.score,
        durationSec: g.durationSec,
      });
    }

    // sort by timestamp desc
    entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return { entries, counts: { medicineEvents: medicineEvents.length, appointments: appointments.length, games: games.length } };
  }
}
