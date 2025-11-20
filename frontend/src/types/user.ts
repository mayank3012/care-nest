import type { Appointment } from "./appointments";

export type User = {
    userId: number;
    name: string;
    email: string;
    mobile: string;
    role: "senior" | "caregiver" | "admin" | string; // narrow if you know all roles
    caregiverId: number | null;
    dateOfBirth: string; // ISO date string (e.g., "2000-12-30T00:00:00.000Z")
    currentMedications: string;
    medicalHistory: string;
    alergies: string; // comma separated, or change to string[] if you parse it
    gender: "male" | "female" | "other" | string;
    address: string;
    emergencyContact: string;
    isProfileCompleted: boolean;
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
    moods: any[]; // replace `any` with a Mood type if you have one
    appointments: Appointment[]
    isMoodLogged: boolean;
    // array of medicine reminders returned from profile (optional)
    medicineReminders?: any[];
    seniors?: User[]; // for caregivers, list of seniors they care for
}

export type UserContextType = {
    user: User | null | undefined;
    setUserDetails: ({ _user }: { _user: User }) => void;
    setLogout: () => void;
    addAppointmentToUser: (appointment: Appointment) => void;
    removeAppointmentFromUser: (appointmentId: string) => void;
    setMoodLog: (userMood: any) => void;
    loading: boolean;
    // medicine helpers
    addMedicineToUser?: (medicine: any) => void;
    removeMedicineFromUser?: (medicineId: string) => void;
    updateMedicineInUser?: (medicineId: string, patch: Partial<any>) => void;
    seniors?: User[];
};