export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateSessionId(){
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}