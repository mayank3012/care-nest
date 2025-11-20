import { useContext, useEffect, useState, type ReactNode } from "react";
import { UserContext } from "../user.context";
import type { User } from "../../types/user";
import { callApi } from '../../services/genericApi';
import { useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "../../config/config";
import type { Appointment } from "../../types/appointments";

export const UserProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    console.log("user:", user);
    useEffect(() => {
        (async () => {
            try {
                const res = await callApi<{ user: User }>(API_ENDPOINTS.user.profile, 'GET', undefined, { withCredentials: true });
                if (res && res.user) {
                    console.log("User fetched:", res.user);
                    setUser(res.user); // depends on your API shape
                    if(!res.user.isProfileCompleted && location.pathname !== '/completeProfile'){
                        navigate("/completeProfile");
                    }
                    if (res.user.isProfileCompleted && (location.pathname == '/' || location.pathname == '/completeProfile')) {
                        // route based on role
                        if (res.user.role === 'caregiver') {
                            navigate('/caregiver');
                        } else {
                            navigate('/home');
                        }
                    }
                }
                else {
                    setUser(null);
                    if (location.pathname !== '/') {
                        navigate("/");
                    }
                }

            } catch (err) {
                setUser(null); // not logged in
                if (location.pathname !== '/') {
                    navigate("/");
                }
            } finally {
                setLoading(false); // if you have a loading state
            }
        })();
    }, []);


    const setUserDetails = ({ _user }: { _user: User }) => {
        setUser(_user);
    }
    const setLogout = async () => {
        await callApi<any>(API_ENDPOINTS.auth.logout, 'POST',{},{});
        setUser(null);
    }
    const addAppointmentToUser = (appointment: Appointment) => {
        if (user) {
            setUser({...user, appointments: [...user.appointments, appointment] });
        }
    };

    const setMoodLog = (userMood: any) => {
        if (user) {
            setUser({...user, moods: [...user.moods, userMood], isMoodLogged: true });
        }
    }

    const addMedicineToUser = (medicine: any) => {
        if (user) {
            const existing = (user.medicineReminders || []);
            setUser({ ...user, medicineReminders: [...existing, medicine] });
        }
    };

    const removeMedicineFromUser = (medicineId: string) => {
        if (user) {
            setUser({ ...user, medicineReminders: (user.medicineReminders || []).filter((m: any) => String(m.id) !== String(medicineId)) });
        }
    };

    const updateMedicineInUser = (medicineId: string, patch: Partial<any>) => {
        if (user) {
            setUser({
                ...user,
                medicineReminders: (user.medicineReminders || []).map((m: any) => (String(m.id) === String(medicineId) ? { ...m, ...patch } : m)),
            });
        }
    };

    const removeAppointmentFromUser = (appointmentId: string) => {
        if (user) {
            setUser({...user, appointments: user.appointments.filter(app => app.id !== appointmentId) });
        }
    };

    return (
        <UserContext.Provider value={{ user, setUserDetails, setLogout, addAppointmentToUser, removeAppointmentFromUser, setMoodLog, loading, addMedicineToUser, removeMedicineFromUser, updateMedicineInUser }}>
            {children}
        </UserContext.Provider>
    )

};

export const useUser = () => {
    const context = useContext(UserContext);
    return context?.user;
}
