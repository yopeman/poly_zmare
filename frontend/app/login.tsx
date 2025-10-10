import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';

// Types
interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    admin: {
      name: string;
    };
  };
}

interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

// Constants
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:7000';
const ALERT = {
  TITLES: {
    ERROR: 'Error',
    SUCCESS: 'Success',
    VALIDATION: 'Validation Error',
    LOGIN_SUCCESS: 'Login Successful',
    LOGIN_FAILED: 'Login Failed',
    RESET_SUCCESS: 'Reset Link Sent',
    RESET_FAILED: 'Reset Failed',
  },
  MESSAGES: {
    FILL_ALL_FIELDS: 'Please fill in all fields.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    NETWORK_ERROR: 'Something went wrong. Please check your connection.',
    INVALID_CREDENTIALS: 'Invalid credentials.',
    RESET_EMAIL_SENT: 'Reset token sent to your email!',
    RESET_EMAIL_FAILED: 'Unable to send reset link.',
  },
};

export default function LoginScreen() {
  const router = useRouter();
  const { setToken, setAdminInfo } = useAuth();

  // State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [resetEmail, setResetEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  /* ----------------------------- Helper Functions ----------------------------- */

  const isValidEmail = (email: string): boolean => 
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const showAlert = (title: string, message: string, onPress?: () => void) => {
    console.log(title, message);
    
    if (Platform.OS === 'web') {
      // Web-friendly alert
      if (window.confirm(`${title}\n\n${message}`)) {
        onPress?.();
      }
    } else {
      // Native alert
      Alert.alert(
        title,
        message,
        onPress ? [{ text: 'OK', onPress }] : undefined
      );
    }
  };

  const updateFormData = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  /* ----------------------------- Validation ----------------------------- */

  const validateLoginForm = (): boolean => {
    if (!formData.email.trim() || !formData.password.trim()) {
      showAlert(ALERT.TITLES.VALIDATION, ALERT.MESSAGES.FILL_ALL_FIELDS);
      return false;
    }

    if (!isValidEmail(formData.email)) {
      showAlert(ALERT.TITLES.VALIDATION, ALERT.MESSAGES.INVALID_EMAIL);
      return false;
    }

    return true;
  };

  const validateResetForm = (): boolean => {
    if (!resetEmail.trim()) {
      showAlert(ALERT.TITLES.VALIDATION, 'Please enter your email.');
      return false;
    }

    if (!isValidEmail(resetEmail)) {
      showAlert(ALERT.TITLES.VALIDATION, ALERT.MESSAGES.INVALID_EMAIL);
      return false;
    }

    return true;
  };

  /* ----------------------------- API Calls ----------------------------- */

  const loginUser = async (): Promise<LoginResponse> => {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    return await response.json();
  };

  const sendResetPassword = async (): Promise<ResetPasswordResponse> => {
    const response = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: resetEmail.trim() }),
    });
    return await response.json();
  };

  /* ----------------------------- Handlers ----------------------------- */

  const handleLogin = async () => {
    if (!validateLoginForm() || loading) return;

    setLoading(true);

    try {
      const data = await loginUser();

      if (data.success && data.data) {
        console.log(data.data.admin);
        
        setToken(data.data.token);
        setAdminInfo(data.data.admin);

        showAlert(
          ALERT.TITLES.LOGIN_SUCCESS,
          `Welcome back, ${data.data.admin?.name || 'Admin'}!`,
          () => router.replace('/')
        );
      } else {
        showAlert(
          ALERT.TITLES.LOGIN_FAILED,
          data.message || ALERT.MESSAGES.INVALID_CREDENTIALS
        );
      }
    } catch (error) {
      console.error('Login error:', error);
      showAlert(ALERT.TITLES.ERROR, ALERT.MESSAGES.NETWORK_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => setShowResetModal(true);

  const submitForgotPassword = async () => {
    if (!validateResetForm() || resetLoading) return;

    setResetLoading(true);

    try {
      const data = await sendResetPassword();

      if (data.success) {
        showAlert(
          ALERT.TITLES.RESET_SUCCESS,
          data.message || ALERT.MESSAGES.RESET_EMAIL_SENT
        );
        setShowResetModal(false);
        setResetEmail('');
      } else {
        showAlert(
          ALERT.TITLES.RESET_FAILED,
          data.message || ALERT.MESSAGES.RESET_EMAIL_FAILED
        );
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      showAlert(ALERT.TITLES.ERROR, ALERT.MESSAGES.NETWORK_ERROR);
    } finally {
      setResetLoading(false);
    }
  };

  const handleModalClose = () => {
    setShowResetModal(false);
    setResetEmail('');
  };

  /* ----------------------------- Render Functions ----------------------------- */

  const renderLoginButton = () => (
    <TouchableOpacity
      style={[styles.loginButton, loading && styles.disabledButton]}
      onPress={handleLogin}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.loginButtonText}>Log in</Text>
      )}
    </TouchableOpacity>
  );

  const renderResetPasswordButton = () => (
    <TouchableOpacity
      style={[styles.modalButton, resetLoading && styles.disabledButton]}
      onPress={submitForgotPassword}
      disabled={resetLoading}
    >
      {resetLoading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.modalButtonText}>Send Reset Link</Text>
      )}
    </TouchableOpacity>
  );

  const renderResetModal = () => (
    <Modal
      visible={showResetModal}
      transparent
      animationType="fade"
      onRequestClose={handleModalClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Reset Password</Text>
          <Text style={styles.modalSubtitle}>
            Enter your registered email to receive a reset link.
          </Text>

          <TextInput
            style={styles.modalInput}
            placeholder="Email address"
            placeholderTextColor="#aaa"
            value={resetEmail}
            onChangeText={setResetEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {renderResetPasswordButton()}

          <TouchableOpacity onPress={handleModalClose}>
            <Text style={styles.modalCancel}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  /* ----------------------------- Main Render ----------------------------- */

  return (
    <>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoiding}
        >
            <View style={styles.container}>
              <Text style={styles.title}>Login</Text>
              <Text style={styles.subtitle}>
                Sign in to manage users and access your dashboard
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor="#a0a0a0"
                onChangeText={(value) => updateFormData('email', value)}
                value={formData.email}
                autoCapitalize="none"
                keyboardType="email-address"
                autoCorrect={false}
              />

              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#a0a0a0"
                onChangeText={(value) => updateFormData('password', value)}
                value={formData.password}
                secureTextEntry
              />

              <TouchableOpacity
                style={styles.forgotPasswordButton}
                onPress={handleForgotPassword}
              >
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </TouchableOpacity>

              {renderLoginButton()}
            </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {renderResetModal()}
    </>
  );
}

/* ----------------------------- Styles ----------------------------- */
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#000' },
  keyboardAvoiding: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#000',
    paddingTop: Platform.OS === 'android' ? 25 : 0,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 100,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#a0a0a0',
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    paddingHorizontal: 15,
    color: '#fff',
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  forgotPasswordButton: { alignSelf: 'flex-end', marginBottom: 25 },
  forgotPasswordText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  loginButton: {
    width: '100%',
    height: 50,
    backgroundColor: '#E9435A',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  loginButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  disabledButton: { opacity: 0.7 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#1C1C1C',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalSubtitle: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    width: '100%',
    height: 45,
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    paddingHorizontal: 15,
    color: '#fff',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalButton: {
    width: '100%',
    height: 45,
    backgroundColor: '#E9435A',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalCancel: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5,
  },
});