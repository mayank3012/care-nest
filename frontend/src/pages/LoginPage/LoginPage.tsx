import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { APP_NAME, APP_DESCRIPTION } from '../../constants/app';
import { callApi } from '../../services/genericApi';
import type { User } from '../../types/user';
import { UserContext } from '../../context/user.context';
import { API_ENDPOINTS } from '../../config/config';

export const LoginPage: React.FC = () => {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [userEmail, setUserEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const {setUserDetails} = useContext(UserContext) || {};
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await callApi<{ sessionId: string }>(
        API_ENDPOINTS.auth.sendOtp,
        'POST',
        { email: userEmail }
      );
      if (response) {
        setSessionId(response.sessionId);
        setStep('otp');
        setError('');
      }
    } catch (err) {
      console.log(err);
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      const response = await callApi<{ success: boolean; data: User }>(
        API_ENDPOINTS.auth.verifyOtp,
        'POST',
        { email: userEmail, otp, sessionId }
      );
      if (response.success && response.data) {
        setError('');
        const _user : User = response.data;
        setUserDetails && setUserDetails({_user});
        // navigate based on role and profile completion
        if (!_user.isProfileCompleted) {
          navigate('/completeProfile');
        } else if (_user.role === 'caregiver') {
          navigate('/caregiver');
        } else {
          navigate('/home');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify OTP');
    } finally {
      setIsLoading(false);
    }
  };
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setUserEmail(value);
      setError('');
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 6) {
      setOtp(value);
      setError('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-lg">
        <div className="flex flex-col items-center">
          <img
            src="/Logo_full.png"
            alt={APP_NAME}
            className="h-28 w-auto mb-6"
          />
          <h1 className="text-3xl font-bold text-center text-gray-900">
            Welcome to {APP_NAME}
          </h1>
          <p className="mt-2 text-center text-gray-600">
            {APP_DESCRIPTION}
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {step === 'email' ? (
            <>
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <Input
                  label="Enter email to continue"
                  type="email"
                  value={userEmail}
                  onChange={handleEmailChange}
                  placeholder="Enter your email"
                  error={error}
                  autoFocus={true}
                  className=''
                />
                <Button type="submit" fullWidth disabled={isLoading}>
                  {isLoading ? 'Sending OTP...' : 'Send OTP'}
                </Button>
              </form>

              {/* <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="secondary"
                fullWidth
                className="flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
                onClick={() => console.log('Google login to be implemented')}
              >
                <GoogleIcon className="w-5 h-5" />
                Continue with Google
              </Button> */}
            </>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <Input
                label="Enter the OTP sent to your email"
                type="text"
                value={otp}
                onChange={handleOtpChange}
                placeholder="Enter 6-digit OTP"
                error={error}
                maxLength={6}
                pattern="[0-9]*"
                inputMode="numeric"
              />
              <div className="space-y-3">
                <Button type="submit" fullWidth>
                  Verify OTP
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  onClick={() => setStep('email')}
                  className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
                >
                  Back to Email
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
