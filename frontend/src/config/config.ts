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
  }

} as const;
