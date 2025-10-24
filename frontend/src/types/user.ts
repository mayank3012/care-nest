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
}

export type UserContextType = {
    user: User | null | undefined;
    setUserDetails: ({ _user }: { _user: User }) => void;
    setLogout: () => void;
    loading: boolean;
};