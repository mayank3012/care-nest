export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
} as const;

// API endpoints
export const API_ENDPOINTS = {
  auth: {
    sendOtp: 'api/auth/request-otp',
    verifyOtp: 'api/auth/verify-otp',
    googleLogin: 'api/auth/google-login',
    logout: 'api/auth/logout',
  },
  user: {
    profile: 'api/users/me',
    update: 'api/users/update',
    requestCaregiver: 'api/users/request-caregiver',
    getById: 'api/users'
  },

  alerts: {
    get: 'api/alerts',
    markSeen: (id: number) => `api/alerts/${id}/seen`
  },

  caregiverRequests: {
    received: 'api/caregiver-requests/received',
    accept: (id: number) => `api/caregiver-requests/${id}/accept`,
    reject: (id: number) => `api/caregiver-requests/${id}/reject`,
  },
  moods: {
    addMood: 'api/mood-logs/add',
    getMoods: 'api/mood-logs/list',
  },
  gemini:{
    getWordRecoginationGameRound:'api/gemini/get-word-recogination-game-round'
  },
  games:{
    submitGameResult: 'api/games/played',
  },
  appointments:{
    addAppointment: 'api/appointments/Add-Appointment',
    getAppointments: 'api/appointments/Get-Appointments',
    updateAppointmentStatus: 'api/appointments/Update-Appointment-Status',
    deleteAppointment: 'api/appointments/delete-appointment'
  },
  medicineReminder:{
    addMedicineReminder: 'api/medicine-reminders',
    getMedicineReminders: 'api/medicine-reminders',
    deleteMedicineReminder: 'api/medicine-reminders/delete-medicine-reminder',
    markTaken: 'api/medicine-reminders/mark-taken',
    markMissed: 'api/medicine-reminders/mark-missed',
    events: 'api/medicine-reminders/events',
     eventsByUser: 'api/medicine-reminders/events-by-user'
  },
  ml: {
    predict: 'api/ml/predict'
  },
  dashboard: {
    logs: 'api/dashboard/logs'
  }

} as const;
