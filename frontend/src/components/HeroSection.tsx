import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Clock, Calendar, Pill } from "lucide-react";
import type { User } from "../types/user";
import { getAppointmentTypeLabel, getDateTime } from "../lib/utils";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { differenceInMinutes, addDays } from "date-fns";

const HeroSection = ({ user }: { user?: User }) => {
  const navigate = useNavigate();
  const currentDate = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  const appointment = user?.appointments && user?.appointments.length > 0 ? user?.appointments[0] : null;
  const [upcoming, setUpcoming] = useState<Array<{ med: any; nextDose: Date }>>([]);
  // derive upcoming doses from user details (no separate fetch)
  useEffect(() => {
    const meds = (user as any)?.medicineReminders || (user as any)?.medicines || [];
    if (!meds || !meds.length) {
      setUpcoming([]);
      return;
    }

    const now = new Date();
    const getWeekdayName = (date: Date) => date.toLocaleDateString("en-US", { weekday: "long" });
    const parseTime = (timeStr: string, baseDate: Date) => {
      const [hh = "0", mm = "0"] = (timeStr || "").split(":").map((s: string) => s.trim());
      const h = Number(hh || 0);
      const m = Number(mm || 0);
      return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), h, m);
    };

    const collects: Array<{ med: any; nextDose: Date }> = [];

    for (const m of meds) {
      const doseTimes: string[] = m.doseTimes || [];
      const isDaily = !!m.isDaily;
      const daysOfWeek: string[] = m.daysOfWeek || m.selectedDays || [];
      const startDate = m.startDate ? new Date(m.startDate) : null;
      const endDate = m.endDate ? new Date(m.endDate) : null;

      let found = false;
      for (let d = 0; d < 7 && !found; d++) {
        const date = addDays(new Date(), d);
        if (startDate && date < startDate) continue;
        if (endDate && date > endDate) continue;
        const weekday = getWeekdayName(date);
        const allowed = isDaily || daysOfWeek.length === 0 || daysOfWeek.includes(weekday) || daysOfWeek.includes(weekday.slice(0, 3));
        if (!allowed) continue;
        for (const t of doseTimes) {
          const dt = parseTime(t, date);
          if (dt.getTime() > now.getTime()) {
            collects.push({ med: m, nextDose: dt });
            found = true;
            break;
          }
        }
      }

      if (!found && doseTimes.length) {
        for (let d = 1; d <= 14 && !found; d++) {
          const date = addDays(new Date(), d);
          const weekday = getWeekdayName(date);
          const allowed = isDaily || daysOfWeek.length === 0 || daysOfWeek.includes(weekday) || daysOfWeek.includes(weekday.slice(0, 3));
          if (!allowed) continue;
          const dt = parseTime(doseTimes[0], date);
          collects.push({ med: m, nextDose: dt });
          found = true;
          break;
        }
      }
    }

    collects.sort((a, b) => a.nextDose.getTime() - b.nextDose.getTime());
    setUpcoming(collects.slice(0, 2));
  }, [user]);
  const handleAppointmentsClick= () => {
    if(appointment){
      navigate("/appointments");
    }
    else{
      navigate("/appointment-booking");
    }
  }

  

  return (
    <section className="relative bg-gradient-to-br from-medical-blue to-secondary p-6 rounded-2xl text-white mb-8 overflow-hidden">
      <div className="relative z-10">
        <div className="mb-4">
          <h1 className="text-3xl font-bold mb-2">Welcome, {user?.name}</h1>
          <p className="text-white/80 text-lg">
            {currentDate.toLocaleDateString('en-US', dateOptions)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {/* Medicine Reminder */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-reminder-orange/20 p-2 rounded-lg">
                <Pill className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-white">Medicine Reminder</h3>
            </div>
            <div className="space-y-2">
              {upcoming && upcoming.length > 0 ? (
                upcoming.map(({ med: m, nextDose }) => {
                  const now = new Date();
                  const minutes = Math.max(0, differenceInMinutes(nextDose, now));
                  const isTakenRecently = m.lastTaken ? (differenceInMinutes(now, new Date(m.lastTaken)) < 120) : false;

                  return (
                    <div key={m.id} className="flex items-center justify-between">
                      <span className="text-white/90">{`${m.medicineName} ${m.dosage}`}</span>
                      <Badge variant="secondary" className={`${isTakenRecently ? 'bg-secondary/20 text-white' : 'bg-white/10 text-reminder-orange'} border-0`}>
                        {isTakenRecently ? 'Taken' : `Due in ${minutes < 60 ? `${minutes} min` : `${Math.max(1, Math.round(minutes/60))} hours`}`}
                      </Badge>
                    </div>
                  );
                })
              ) : (
                <div className="text-white/80">No medicine reminders</div>
              )}
            </div>
          </Card>

          {/* Appointment Reminder */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-4 relative cursor-pointer" onClick={handleAppointmentsClick}>
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-secondary/20 p-2 rounded-lg">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              {appointment ?
                <h3 className="font-semibold text-white">Next Appointment</h3>
                :
                <h3 className="font-semibold text-white">No Upcoming Appointments</h3>
              }
            </div>
            {appointment ?
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-white/70" />
                  <span className="text-white/90">{`${appointment.name} - ${getAppointmentTypeLabel(appointment.type || '')}`}</span>
                </div>
                <div className="text-white/80 text-sm flex justify-between">
                  {getDateTime(appointment.appointmentDate || new Date())}
                  <div className="flex gap-5">
                    {new Date(appointment.appointmentDate) < new Date() ?
                      <Badge variant="outline" className="bg-destructive text-destructive-foreground">
                        Due
                      </Badge>
                      : null
                    }
                    {
                      user?.appointments && user.appointments.length > 1 ?
                        <Badge variant="outline" className="text-white">
                          +{user.appointments.length - 1}
                        </Badge>
                        : null
                    }
                  </div>
                </div>
              </div>
              : <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Link to={'appointment-booking'} className="text-white p-2 border-2 rounded-4xl w-full text-center" >Create New Appointment</Link>
                </div>
              </div>
            }
          </Card>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
    </section>
  );
};

export default HeroSection;