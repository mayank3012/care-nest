export interface Appointment {
  id: string;
  type: "test" | "doctor" | "checkup";
  name: string;
  appointmentDate: Date;
  address: string;
  description?: string;
  status: "scheduled" | "completed" | "missed";
  createdAt: string;
}