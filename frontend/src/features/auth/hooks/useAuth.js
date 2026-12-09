import { useContext } from 'react';
import { AuthContext } from '../auth.context';
import { login, register, logout, sendOtp, registerWithOtp } from '../services/auth.api';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');

  const { user, setUser, loading, setLoading } = context;

  const handleSendOtp = async ({ username, email }) => {
    setLoading(true);
    try {
      const data = await sendOtp({ username, email });
      return { success: true, message: data.message };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Could not send the verification email.' };
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterWithOtp = async (payload) => {
    setLoading(true);
    try {
      const data = await registerWithOtp(payload);
      setUser(data.user);
      return { success: true, message: data.message };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Verification failed. Check the code and try again.' };
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (payload) => {
    setLoading(true);
    try {
      const data = await register(payload);
      setUser(data.user);
      return { success: true, message: data.message };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Registration failed.' };
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (payload) => {
    setLoading(true);
    try {
      const data = await login(payload);
      setUser(data.user);
      return { success: true, message: data.message };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Unable to sign in. Check your details.' };
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      setUser(null);
      return true;
    } catch {
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { user, loading, handleLogin, handleRegister, handleSendOtp, handleRegisterWithOtp, handleLogout };
};
