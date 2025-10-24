import { clsx, type ClassValue } from "clsx"
import { format } from "date-fns";
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getAppointmentTypeLabel = (appointmentType:string) => {
    switch (appointmentType) {
      case "test":
        return "Test/Lab";
      case "doctor":
        return "Doctor Consultation";
      case "checkup":
        return "Health Checkup";
      default:
        return "";
    }
  }

export const getDateTime = (datetime:Date) => {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate()+1);
  const yesterday = new Date();
  yesterday.setDate(today.getDate()-1);
  if(new Date(datetime).toDateString()==today.toDateString()){
    return format(new Date(datetime), "'Today' 'at' p")
  }
  if(new Date(datetime).toDateString()==tomorrow.toDateString()){
    return format(new Date(datetime), "'Tomorrow' 'at' p")
  }
  return format(new Date(datetime), "PPP 'at' p");
}
