export const SignInEmail:string = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>CareNest Sign-In OTP</title>
  <style>
    body {
      font-family: 'Segoe UI', sans-serif;
      background-color: #f4f4f4;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      padding: 30px;
    }
    .header {
      text-align: center;
      padding-bottom: 20px;
    }
    .header h1 {
      color: #1976D2;
      margin: 0;
    }
    .otp-box {
      background-color: #e3f2fd;
      color: #1976D2;
      font-size: 32px;
      font-weight: bold;
      text-align: center;
      padding: 20px;
      border-radius: 6px;
      letter-spacing: 4px;
      margin: 20px 0;
    }
    .message {
      font-size: 16px;
      color: #333333;
      line-height: 1.6;
    }
    .footer {
      text-align: center;
      font-size: 12px;
      color: #888888;
      margin-top: 30px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>CareNest</h1>
    </div>
    <div class="message">
      <p>Hello {{email}},</p>
      <p>Your One-Time Password (OTP) for sign-in is:</p>
    </div>
    <div class="otp-box">
      {{OTP_CODE}}
    </div>
    <div class="message">
      <p>This OTP is valid for the next 10 minutes. Please do not share it with anyone.</p>
      <p>If you did not request this, please ignore this email or contact support.</p>
    </div>
    <div class="footer">
      &copy; 2025 CareNest. All rights reserved.
    </div>
  </div>
</body>
</html>`;