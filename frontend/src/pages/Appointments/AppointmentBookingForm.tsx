import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../components/ui/form";
import { useToast } from "../../hooks/use-toast";
import { cn } from "../../lib/utils";
import { BackButton } from "../../components/shared/BackButton";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";
import { useContext } from "react";
import { UserContext } from "../../context/user.context";
import type { Appointment } from "../../types/appointments";

const appointmentBookingSchema = z.object({
  appointmentType: z.enum(["test", "doctor", "checkup"], {
    message: "Please select an appointment type",
  }),
  providerName: z.string().min(1, "Provider name is required"),
  appointmentDate: z.date({ message: "Appointment date is required" }),
  appointmentTime: z.string().min(1, "Appointment time is required"),
  address: z.string().min(1, "Address is required"),
  description: z.string().optional(),
  reminderDateTime: z.date().optional(),
});

type AppointmentBookingForm = z.infer<typeof appointmentBookingSchema>;

const AppointmentBookingFormPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const addAppointmentToUser = useContext(UserContext)?.addAppointmentToUser;

  const form = useForm<AppointmentBookingForm>({
    resolver: zodResolver(appointmentBookingSchema),
    defaultValues: {
      providerName: "",
      appointmentTime: "",
      address: "",
      description: "",
    },
  });

  const appointmentType = form.watch("appointmentType");

  const getProviderLabel = () => {
    switch (appointmentType) {
      case "test":
        return "Pathology/Lab Name";
      case "doctor":
        return "Doctor Name";
      case "checkup":
        return "Hospital/Clinic Name";
      default:
        return "Provider Name";
    }
  };

  const onSubmit = async (data: AppointmentBookingForm) => {
    // Combine date and time for the appointment
    const appointmentDateTime = new Date(data.appointmentDate);
    const [hours, minutes] = data.appointmentTime.split(':').map(Number);
    appointmentDateTime.setHours(hours, minutes, 0, 0);

    const structuredData = {
      type: data.appointmentType,
      name: data.providerName,
      appointmentDate: appointmentDateTime,
      address: data.address,
      description: data.description,
      reminderTime: data.reminderDateTime,
      createdAt: new Date(),
    };

    try {
      debugger;
      const res = await callApi<Appointment>(API_ENDPOINTS.appointments.addAppointment, 'POST', structuredData,{
        withCredentials: true
      });
      if(addAppointmentToUser){
        addAppointmentToUser(res)
      }
      toast({
        title: "Appointment Booked",
        description: "Your appointment has been scheduled successfully.",
      });

      navigate("/appointments");
    } catch (error) {
      console.error("Error booking appointment:", error);
      toast({
        title: "Error",
        description: "Failed to book the appointment. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <BackButton 
            title="Appointments"
            subtitle="Manage your Appointments"
            to="/appointments"
        />

        <Card className="p-8 shadow-lg border-muted/20 backdrop-blur-sm bg-card/95">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-6">
                {/* Appointment Type */}
                <FormField
                  control={form.control}
                  name="appointmentType"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel className="text-base mb-2">Appointment Type *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select appointment type" />
                          </SelectTrigger>
                        </FormControl>
                      <SelectContent>
                        <SelectItem value="test">Test/Lab</SelectItem>
                        <SelectItem value="doctor">Doctor Consultation</SelectItem>
                        <SelectItem value="checkup">Health Checkup</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Provider Name */}
              <FormField
                control={form.control}
                name="providerName"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-base">{getProviderLabel()} *</FormLabel>
                    <FormControl>
                      <Input
                        className="h-11 transition-shadow focus:ring-2 ring-offset-background"
                        placeholder={
                          appointmentType === "test"
                            ? "e.g., Quest Diagnostics"
                            : appointmentType === "doctor"
                            ? "e.g., Dr. Sarah Johnson"
                            : "e.g., City General Hospital"
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Appointment Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="appointmentDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Appointment Date *</FormLabel>
                          <FormControl>
                            <Input
                              className={cn(
                                "w-full h-11 pl-3 text-left font-normal border-input hover:bg-muted/50 transition-colors",
                                !field.value && "text-muted-foreground"
                              )}
                              value={field.value ? format(field.value, 'yyyy-MM-dd') : ''}
                              onChange={e => field.onChange(e.target.valueAsDate)}
                              type="date"
                            >
                            </Input>
                          </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Appointment Time */}
              <FormField
                control={form.control}
                name="appointmentTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base">Appointment Time *</FormLabel>
                      <FormControl>
                        <Input
                          type="time"
                          className="h-11 transition-shadow focus:ring-2 ring-offset-background"
                          {...field}
                        />
                      </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Address */}
              </div>

              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Address *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter the full address of the appointment location..."
                          className="resize-none min-h-[80px] transition-shadow focus:ring-2 ring-offset-background"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description/Notes */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Description/Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Additional details about the appointment, symptoms, or special instructions..."
                          className="resize-none min-h-[80px] transition-shadow focus:ring-2 ring-offset-background"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              {/* Reminder Time */}
              <FormField
                control={form.control}
                name="reminderDateTime"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-base">Reminder Time (Optional)</FormLabel>
                    
                        <FormControl>
                          <Input
                              className={cn(
                                "w-full h-11 pl-3 text-left font-normal border-input hover:bg-muted/50 transition-colors",
                                !field.value && "text-muted-foreground"
                              )}
                              value={field.value ? format(field.value, 'yyyy-MM-dd') : ''}
                              onChange={e => field.onChange(e.target.valueAsDate)}
                              type="date"
                            >
                            </Input>
                        </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              </div>
              {/* Submit Button */}
              <div className="flex gap-4 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/Appointments")}
                  className="flex-1 h-11 text-base hover:bg-muted/80 transition-colors"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 h-11 text-base bg-primary hover:bg-primary/90 transition-colors"
                >
                  Book Appointment
                </Button>
              </div>
              </div>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default AppointmentBookingFormPage;