import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
  ScrollView,
  Animated,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from 'expo-router';
import { BASE_URL } from "@/constants/baseurl";

export default function ProfileScreen() {
  const { token, setToken, adminInfo, setAdminInfo } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    username: adminInfo?.username || "",
    email: adminInfo?.email || "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  useEffect(() => {
    if (!token) {
      router.replace('/login');
    }
    
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // ✅ Fetch profile data once when mounted
  useEffect(() => {
    if (!token) return;

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/auth/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (data.success && data.data?.admin) {
          setAdminInfo(data.data.admin);
          setFormData({
            username: data.data.admin.username,
            email: data.data.admin.email,
            password: "",
          });
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        showAlert("Error", "Failed to load profile data. Please check your connection.");
      }
    };

    fetchProfile();
  }, [token]);

  // ✅ Unified alert function for both platforms
  const showAlert = (title, message, isConfirmation = false) => {
    if (isConfirmation) {
      return new Promise((resolve) => {
        if (Platform.OS === 'web') {
          resolve(window.confirm(`${title}\n\n${message}`));
        } else {
          Alert.alert(
            title,
            message,
            [
              {
                text: "Cancel",
                style: "cancel",
                onPress: () => resolve(false)
              },
              {
                text: "OK",
                onPress: () => resolve(true)
              }
            ],
            { cancelable: false }
          );
        }
      });
    } else {
      if (Platform.OS === 'web') {
        alert(`${title}\n\n${message}`);
      } else {
        Alert.alert(title, message);
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogout = () => {
    showAlert("Logout", "Are you sure you want to logout?", true).then((confirmed) => {
      if (confirmed) {
        setToken(null);
        router.replace('/login');
      }
    });
  };

  // ✅ Update profile
  const handleUpdate = async () => {
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      const res = await fetch(`${BASE_URL}/api/auth/profile/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        showAlert("Success", "Your profile has been updated successfully!");
        setAdminInfo(data.data.admin);
        setFormData({ ...formData, password: "" });
        setErrors({});
      } else {
        showAlert("Update Failed", data.message || "Failed to update profile. Please try again.");
      }
    } catch (err) {
      console.error(err);
      showAlert("Network Error", "Unable to connect to server. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete own account
  const handleDelete = async () => {
    if (!token) {
      showAlert("Authentication Required", "You must be logged in to delete your account.");
      return;
    }

    const finalConfirmation = await showAlert(
      "Delete Account",
      "This will permanently erase your account and all associated data. This action cannot be reversed.",
      true
    );

    if (!finalConfirmation) return;

    try {
      const res = await fetch(`${BASE_URL}/api/auth/delete/me`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.success) {
        showAlert("Account Deleted", "Your account has been permanently deleted. You will be logged out shortly.");

        // ✅ Clear all session data before redirect
        setToken(null);
        setAdminInfo(null);
        await AsyncStorage.multiRemove(["token", "adminInfo"]);

        setTimeout(() => {
          router.replace("/login");
          if (Platform.OS === 'web') {
            window.location.reload();
          }
        }, 1000);
      } else {
        showAlert("Deletion Failed", data.message || "Failed to delete account. Please try again later.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      showAlert("Server Error", "We encountered an issue while processing your request. Please check your connection and try again.");
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <View style={styles.profileIcon}>
                  <Ionicons name="person" size={32} color="#3b82f6" />
                </View>
                <Text style={styles.title}>My Profile</Text>
                <Text style={styles.subtitle}>
                  Manage your account settings and preferences
                </Text>
              </View>
            </View>

            {/* Profile Form */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Profile Information</Text>
              
              {/* Username Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputHeader}>
                  <Ionicons name="person" size={16} color="#71717a" />
                  <Text style={styles.inputLabel}>Username</Text>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    errors.username && styles.inputError
                  ]}
                  placeholder="Enter your username"
                  placeholderTextColor="#71717a"
                  value={formData.username}
                  onChangeText={(text) => {
                    setFormData({ ...formData, username: text });
                    if (errors.username) {
                      setErrors({ ...errors, username: '' });
                    }
                  }}
                  autoCapitalize="none"
                />
                {errors.username && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="warning" size={14} color="#ef4444" />
                    <Text style={styles.errorText}>{errors.username}</Text>
                  </View>
                )}
              </View>

              {/* Email Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputHeader}>
                  <Ionicons name="mail" size={16} color="#71717a" />
                  <Text style={styles.inputLabel}>Email Address</Text>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    errors.email && styles.inputError
                  ]}
                  placeholder="Enter your email"
                  placeholderTextColor="#71717a"
                  value={formData.email}
                  onChangeText={(text) => {
                    setFormData({ ...formData, email: text });
                    if (errors.email) {
                      setErrors({ ...errors, email: '' });
                    }
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {errors.email && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="warning" size={14} color="#ef4444" />
                    <Text style={styles.errorText}>{errors.email}</Text>
                  </View>
                )}
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputHeader}>
                  <Ionicons name="lock-closed" size={16} color="#71717a" />
                  <Text style={styles.inputLabel}>New Password</Text>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    errors.password && styles.inputError
                  ]}
                  placeholder="Enter new password (optional)"
                  placeholderTextColor="#71717a"
                  secureTextEntry
                  value={formData.password}
                  onChangeText={(text) => {
                    setFormData({ ...formData, password: text });
                    if (errors.password) {
                      setErrors({ ...errors, password: '' });
                    }
                  }}
                  autoCapitalize="none"
                />
                {errors.password && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="warning" size={14} color="#ef4444" />
                    <Text style={styles.errorText}>{errors.password}</Text>
                  </View>
                )}
                <Text style={styles.inputHelp}>
                  Leave empty to keep current password
                </Text>
              </View>

              {/* Update Button */}
              <TouchableOpacity
                style={[
                  styles.updateButton,
                  loading && styles.updateButtonDisabled
                ]}
                onPress={handleUpdate}
                disabled={loading}
              >
                {loading ? (
                  <View style={styles.buttonContent}>
                    <Ionicons name="refresh" size={20} color="#000" />
                    <Text style={styles.updateButtonText}>Updating...</Text>
                  </View>
                ) : (
                  <View style={styles.buttonContent}>
                    <Ionicons name="save" size={20} color="#000" />
                    <Text style={styles.updateButtonText}>Update Profile</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Danger Zone */}
            <View style={styles.dangerSection}>
              <Text style={styles.dangerTitle}>Danger Zone</Text>
              
              {/* Delete Account */}
              <View style={styles.dangerCard}>
                <View style={styles.dangerHeader}>
                  <Ionicons name="trash" size={20} color="#ef4444" />
                  <Text style={styles.dangerCardTitle}>Delete Account</Text>
                </View>
                <Text style={styles.dangerDescription}>
                  Permanently delete your account and all associated data. This action cannot be undone.
                </Text>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={handleDelete}
                >
                  <Ionicons name="trash" size={16} color="#fff" />
                  <Text style={styles.deleteButtonText}>Delete Account</Text>
                </TouchableOpacity>
              </View>

              {/* Logout */}
              <View style={styles.dangerCard}>
                <View style={styles.dangerHeader}>
                  <Ionicons name="log-out" size={20} color="#f59e0b" />
                  <Text style={styles.dangerCardTitle}>Logout</Text>
                </View>
                <Text style={styles.dangerDescription}>
                  Sign out of your account. You can log back in anytime.
                </Text>
                <TouchableOpacity 
                  style={styles.logoutButton}
                  onPress={handleLogout}
                >
                  <Ionicons name="log-out" size={16} color="#fff" />
                  <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  headerContent: {
    alignItems: 'center',
  },
  profileIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
  },
  formSection: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  inputHelp: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 6,
    marginLeft: 4,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginLeft: 6,
  },
  updateButton: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 8,
  },
  updateButtonDisabled: {
    backgroundColor: '#374151',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  updateButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
  dangerSection: {
    padding: 24,
    paddingTop: 0,
  },
  dangerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  dangerCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  dangerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dangerCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  dangerDescription: {
    fontSize: 14,
    color: '#9ca3af',
    lineHeight: 20,
    marginBottom: 16,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f59e0b',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});