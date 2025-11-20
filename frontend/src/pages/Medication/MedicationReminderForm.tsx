import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../../context/user.context";

import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { Checkbox } from "../../components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../components/ui/form";
import { useToast } from "../../hooks/use-toast";
import { cn } from "../../lib/utils";
import { BackButton } from "../../components/shared/BackButton";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";

const weekdays = [
  { id: "monday", label: "Monday" },
  { id: "tuesday", label: "Tuesday" },
  { id: "wednesday", label: "Wednesday" },
  { id: "thursday", label: "Thursday" },
  { id: "friday", label: "Friday" },
  { id: "saturday", label: "Saturday" },
  { id: "sunday", label: "Sunday" },
];

const medicineReminderSchema = z.object({
  medicineName: z.string().min(1, "Medicine name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  scheduleType: z.enum(["daily", "selective"]),
  selectedDays: z.array(z.string()).min(1, "Select at least one day"),
  dosesPerDay: z.number().min(1, "At least 1 dose per day required").max(12, "Maximum 12 doses per day"),
  doseTimes: z.array(z.string().min(1, "Time is required")),
  startDate: z.date({ message: "Start date is required" }),
  endDate: z.date().optional(),
  notes: z.string().optional(),
});

type MedicineReminderForm = z.infer<typeof medicineReminderSchema>;

const MedicineReminderFormPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const userCtx = useContext(UserContext);
  const [doseTimes, setDoseTimes] = useState<string[]>([""]);

  const form = useForm<MedicineReminderForm>({
    resolver: zodResolver(medicineReminderSchema),
    defaultValues: {
      medicineName: "",
      dosage: "",
      scheduleType: "daily",
      selectedDays: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
      dosesPerDay: 1,
      doseTimes: [""],
      notes: "",
    },
  });

  const scheduleType = form.watch("scheduleType");
  const dosesPerDay = form.watch("dosesPerDay");

  // Update selected days when schedule type changes
  const handleScheduleTypeChange = (value: "daily" | "selective") => {
    if (value === "daily") {
      form.setValue("selectedDays", ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]);
    } else {
      form.setValue("selectedDays", []);
    }
  };

  // Update dose times when doses per day changes
  const handleDosesPerDayChange = (value: number) => {
    const newDoseTimes = Array(value).fill("").map((_, index) => doseTimes[index] || "");
    setDoseTimes(newDoseTimes);
    form.setValue("doseTimes", newDoseTimes);
  };

  const updateDoseTime = (index: number, time: string) => {
    const newDoseTimes = [...doseTimes];
    newDoseTimes[index] = time;
    setDoseTimes(newDoseTimes);
    form.setValue("doseTimes", newDoseTimes);
  };

  const onSubmit = async (data: MedicineReminderForm) => {
    const structuredData = {
      medicineName: data.medicineName,
      dosage: data.dosage,
      schedule: {
        type: data.scheduleType,
        days: data.selectedDays,
        dosesPerDay: data.dosesPerDay,
        times: data.doseTimes,
      },
      startDate: data.startDate.toISOString(),
      endDate: data.endDate?.toISOString(),
      notes: data.notes,
      isActive: true,
    };

    try {
        const resp = await callApi<any>(API_ENDPOINTS.medicineReminder.addMedicineReminder, "POST" , structuredData, {
        withCredentials: true
      });

      toast({
        title: 'Medicine Reminder Created',
        description: 'Your medication reminder has been saved successfully.',
      });

        // add to user context if provider exposed helper and API returned the created object
        if (resp && resp.id && userCtx?.addMedicineToUser) {
          userCtx.addMedicineToUser(resp);
        }

      navigate('/medications');
    } catch (err: any) {
      console.error('Create medicine reminder failed', err);
      toast({
        title: 'Error',
        description: err?.response?.data?.message || 'Failed to create medicine reminder',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-6">
          <BackButton to="/Medications" title="Medications" subtitle="Manage your medication reminders" />
        </div>

        <Card className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Medicine Name */}
              <FormField
                control={form.control}
                name="medicineName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Medicine Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Lisinopril" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Dosage */}
              <FormField
                control={form.control}
                name="dosage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dosage *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 500 mg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Schedule Type */}
              <FormField
                control={form.control}
                name="scheduleType"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Schedule Type *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={(value:string) => {
                          field.onChange(value);
                          handleScheduleTypeChange(value as "daily" | "selective");
                        }}
                        value={field.value}
                        className="flex space-x-32"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="daily" className="flex justify-center" id="daily" />
                          <Label htmlFor="daily">Daily</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="selective" className="flex justify-center" id="selective" />
                          <Label htmlFor="selective">Selective Days</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Selective Days */}
              {scheduleType === "selective" && (
                <FormField
                  control={form.control}
                  name="selectedDays"
                  render={() => (
                    <FormItem>
                      <FormLabel>Select Days *</FormLabel>
                      <div className="flex space-x-8  flex-wrap">
                        {weekdays.map((day) => (
                          <FormField
                            key={day.id}
                            control={form.control}
                            name="selectedDays"
                            render={({ field }) => (
                              <FormItem className="space-y-0 flex flex-row items-center space-x-1">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(day.id)}
                                    onCheckedChange={(checked:boolean) => {
                                      return checked
                                        ? field.onChange([...field.value, day.id])
                                        : field.onChange(
                                            field.value?.filter((value) => value !== day.id)
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-sm font-normal">
                                  {day.label}
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Doses Per Day */}
              <FormField
                control={form.control}
                name="dosesPerDay"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of doses per day *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={12}
                        {...field}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 1;
                          field.onChange(value);
                          handleDosesPerDayChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Dose Times */}
              <div className="space-y-3">
                <Label>Dose Times *</Label>
                {Array.from({ length: dosesPerDay }).map((_, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <Label className="min-w-[80px]">Dose {index + 1}:</Label>
                    <Input
                      type="time"
                      value={doseTimes[index] || ""}
                      onChange={(e) => updateDoseTime(index, e.target.value)}
                      className="flex-1"
                      required
                    />
                  </div>
                ))}
              </div>

              {/* Start Date */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Start Date *</FormLabel>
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

              {/* End Date */}
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>End Date (Optional)</FormLabel>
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

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Additional instructions or notes..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/medications")}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Create Reminder
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default MedicineReminderFormPage;