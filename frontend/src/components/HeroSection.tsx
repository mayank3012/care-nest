import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Clock, Calendar, Pill } from "lucide-react";
import type { User } from "../types/user";
import { getAppointmentTypeLabel, getDateTime } from "../lib/utils";
import { Link, useNavigate } from "react-router-dom";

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
          <h1 className="text-3xl font-bold mb-2">Good Morning, {user?.name}</h1>
          <p className="text-white/80 text-lg">
            {currentDate.toLocaleDateString('en-US', dateOptions)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {/* Medicine Reminder */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-reminder-orange/20 p-2 rounded-lg">
                <Pill className="w-5 h-5 text-reminder-orange" />
              </div>
              <h3 className="font-semibold text-white">Medicine Reminder</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white/90">Lisinopril 10mg</span>
                <Badge variant="secondary" className="bg-reminder-orange/20 text-reminder-orange border-0">
                  Due in 2 hours
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/90">Metformin 500mg</span>
                <Badge variant="secondary" className="bg-secondary/20 text-white border-0">
                  Taken
                </Badge>
              </div>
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
                  {new Date(appointment.appointmentDate) < new Date() ?
                    <Badge variant="outline" className="bg-destructive text-destructive-foreground">
                      Due
                    </Badge>
                    : null
                  }
                </div>
              </div>
              : <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Link to={'appointment-booking'} className="text-white p-2 border-2 rounded-4xl w-full text-center" >Create New Appointment</Link>
                </div>
              </div>
            }
            {
              user?.appointments && user.appointments.length>1?
                <Badge variant="outline" className="absolute bottom-5 right-5 text-white">
                    +{user.appointments.length-1}
                </Badge>
              :null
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