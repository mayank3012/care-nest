import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Calendar, Clock, MapPin, FileText, CheckCircle2, XCircle, Trash2Icon } from "lucide-react";

import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { useToast } from "../../hooks/use-toast";
import { BackButton } from "../../components/shared/BackButton";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";
import type { Appointment } from "../../types/appointments";
import { getDateTime } from "../../lib/utils";
import { UserContext } from "../../context/user.context";

const AppointmentsList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const removeAppointmentFromUser = useContext(UserContext)?.removeAppointmentFromUser;

  // Mock data - replace with actual data from your backend
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(()=>{
    const getAppointments = async () => {
     const response = await callApi<Appointment[]>(API_ENDPOINTS.appointments.getAppointments,'GET',undefined,{ withCredentials:true });
     console.log(response);
     if(response && response.length){
      setAppointments(response);
     }
    };
    getAppointments();
  },[])

  const handleStatusChange = async (appointmentId: string, newStatus: "completed" | "missed") => {
    try{
      const structuredBody = {
        appointmentId:appointmentId,
        status: newStatus
      };
      await callApi<any>(API_ENDPOINTS.appointments.updateAppointmentStatus, 'PUT', structuredBody, {withCredentials:true});
      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, status: newStatus }
            : apt
        )
      );
      if(removeAppointmentFromUser){
        removeAppointmentFromUser(appointmentId);
      }
      toast({
        title: `Appointment ${newStatus}`,
        description: `The appointment has been marked as ${newStatus}.`,
      });
    }
    catch (ex){
      console.log(ex);
      toast({
        title:`Unkonw error`,
        description:`Unkown error occuered`,
        variant:'destructive'
      })
    }
  };

  const handleDelete = async (appointmentId: string) => {
    try{
      if(!confirm('Are you sure to delete?')){
        return;
      }
      await callApi<any>(API_ENDPOINTS.appointments.deleteAppointment, 'DELETE', {appointmentId}, {withCredentials:true});
      setAppointments(prev => 
        prev.filter(apt => 
          apt.id != appointmentId
        )
      );
      if(removeAppointmentFromUser){
        removeAppointmentFromUser(appointmentId);
      }
      toast({
        title: `Appointment Deleted`,
        description: `The appointment has been deleted successfully.`,
      });
    }
    catch (ex){
      console.log(ex);
      toast({
        title:`Unkonw error`,
        description:`Unkown error occuered`,
        variant:'destructive'
      })
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "doctor": return "bg-primary text-primary-foreground";
      case "test": return "bg-secondary text-secondary-foreground";
      case "checkup": return "bg-accent text-accent-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-secondary text-secondary-foreground";
      case "missed": return "bg-destructive text-destructive-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const overDueAppointments = appointments.filter(apt => apt.status === "scheduled" && new Date(apt.appointmentDate) < new Date());
  const upcomingAppointments = appointments.filter(apt => apt.status === "scheduled" && new Date(apt.appointmentDate) >= new Date());
  const pastAppointments = appointments.filter(apt => apt.status !== "scheduled");

  const getDeleteButton = (id: string) => {
    return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => handleDelete(id)}
      className="flex items-center cursor-pointer gap-2"
    >
      <Trash2Icon />
    </Button>)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <BackButton title="Appointments" to="/Home" subtitle="Manage your medical appointments" />
          
          <Button 
            onClick={() => navigate("/appointment-booking")}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create New
          </Button>
        </div>

        <div className="mb-8">
          {/* Past Appointments */}
        {overDueAppointments.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Over Due Appointments</h2>
            <div className="grid gap-4">
              {overDueAppointments.map((appointment) => (
                <Card key={appointment.id} className="p-6 opacity-100">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge className={getTypeColor(appointment.type)}>
                        {appointment.type.charAt(0).toUpperCase() + appointment.type.slice(1)}
                      </Badge>
                      <Badge variant="outline" className={getStatusColor(appointment.status)}>
                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(appointment.id, "completed")}
                        className="flex items-center gap-2 bg-secondary cursor-pointer hover:bg-secondary/90"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Done
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleStatusChange(appointment.id, "missed")}
                        className="flex items-center cursor-pointer gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Missed
                      </Button>
                      {getDeleteButton(appointment.id)}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground text-lg mb-2">
                      {appointment.name}
                    </h3>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>
                          {getDateTime(appointment.appointmentDate)}
                        </span>
                      </div>
                      
                      <div className="flex items-start gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4 mt-0.5" />
                        <span>{appointment.address}</span>
                      </div>
                      
                      {appointment.description && (
                        <div className="flex items-start gap-2 text-muted-foreground">
                          <FileText className="w-4 h-4 mt-0.5" />
                          <span>{appointment.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
        </div>
        {/* Upcoming Appointments */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4">Upcoming Appointments</h2>
          {upcomingAppointments.length === 0 ? (
            <Card className="p-8 text-center">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No upcoming appointments</p>
              <Button 
                onClick={() => navigate("/appointment-booking")}
                variant="outline"
              >
                Schedule Your {pastAppointments.length ? "Next" : "First"} Appointment
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4">
              {upcomingAppointments.map((appointment) => (
                <Card key={appointment.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge className={getTypeColor(appointment.type)}>
                        {appointment.type.charAt(0).toUpperCase() + appointment.type.slice(1)}
                      </Badge>
                      <Badge variant="outline" className={getStatusColor(appointment.status)}>
                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                      </Badge>
                    </div>
                    {getDeleteButton(appointment.id)}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg mb-2">
                        {appointment.name}
                      </h3>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>
                            {getDateTime(appointment.appointmentDate)}
                          </span>
                        </div>
                        
                        <div className="flex items-start gap-2 text-muted-foreground">
                          <MapPin className="w-4 h-4 mt-0.5" />
                          <span>{appointment.address}</span>
                        </div>
                        
                        {appointment.description && (
                          <div className="flex items-start gap-2 text-muted-foreground">
                            <FileText className="w-4 h-4 mt-0.5" />
                            <span>{appointment.description}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Past Appointments */}
        {pastAppointments.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Past Appointments</h2>
            <div className="grid gap-4">
              {pastAppointments.map((appointment) => (
                <Card key={appointment.id} className="p-6 opacity-75">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge className={getTypeColor(appointment.type)}>
                        {appointment.type.charAt(0).toUpperCase() + appointment.type.slice(1)}
                      </Badge>
                      <Badge variant="outline" className={getStatusColor(appointment.status)}>
                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground text-lg mb-2">
                      {appointment.name}
                    </h3>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>
                          {getDateTime(appointment.appointmentDate)}
                        </span>
                      </div>
                      
                      <div className="flex items-start gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4 mt-0.5" />
                        <span>{appointment.address}</span>
                      </div>
                      
                      {appointment.description && (
                        <div className="flex items-start gap-2 text-muted-foreground">
                          <FileText className="w-4 h-4 mt-0.5" />
                          <span>{appointment.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentsList;