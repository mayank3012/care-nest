import './main.css'
import './App.scss'
import React from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LoginPage } from './pages/LoginPage'
import Home from './pages/Home/Home';
import { UserProvider } from './context/providers/user.provider';
import Layout from './components/Layout/Layout';
import CompleteProfile from './pages/LoginPage/CompleteProfile';
import { Toaster } from "./components/ui/toaster";
import Games from './pages/Games/Games';
import MedicineReminderFormPage from './pages/Medication/MedicationReminderForm';
import AppointmentBookingFormPage from './pages/Appointments/AppointmentBookingForm';
import MedicationsList from './pages/Medication/MedicationsList';
import AppointmentsList from './pages/Appointments/AppointmentList';



export default function App() {
  // Update document metadata
  React.useEffect(() => {
    document.title = "carenest";
    const favicon = document.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
    if (favicon) {
      favicon.href = "/your-new-favicon.png";
    }
  }, []);


  return (
    <BrowserRouter>
      <UserProvider>
        <Layout>
          <Toaster />
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/completeProfile" element={<CompleteProfile />} />
            <Route path="/home" element={<Home />} />
            <Route path="/games" element={<Games />} />
            <Route path="/medications" element={<MedicationsList />} />
            <Route path="/medicine-reminder" element={<MedicineReminderFormPage />} />
            <Route path="/appointments" element={<AppointmentsList />} />
            <Route path="/appointment-booking" element={<AppointmentBookingFormPage />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </UserProvider>
    </BrowserRouter>
  );
}