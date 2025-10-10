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
} from "react-native";
import { useAuth } from "context/AuthContext";
import { useRouter } from 'expo-router';

export default function ProfilePage() {
  const { token, setToken, adminInfo, setAdminInfo } = useAuth();
  const router = useRouter();

  const BASE_URL =
    Platform.OS === 'web'
      ? 'http://localhost:7000'
      : 'http://192.168.42.126:7000';

  const [formData, setFormData] = useState({
    username: adminInfo?.username || "",
    email: adminInfo?.email || "",
    password: "",
  });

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
          console.log(data);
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
    if (!token) {
      showAlert("Authentication Required", "You must be logged in to update your profile.");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      showAlert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/auth/profile`, {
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
      } else {
        showAlert("Update Failed", data.message || "Failed to update profile. Please try again.");
      }
    } catch (err) {
      console.error(err);
      showAlert("Network Error", "Unable to connect to server. Please check your internet connection and try again.");
    }
  };

  // ✅ Delete own account
  const handleDelete = async () => {
    if (!token) {
      showAlert("Authentication Required", "You must be logged in to delete your account.");
      return;
    }

    const confirmed = await showAlert(
      "Delete Account",
      "⚠️ This action cannot be undone!\n\nAll your data will be permanently deleted. Are you absolutely sure you want to proceed?",
      true
    );

    if (!confirmed) return;

    // Double confirmation for destructive action
    const finalConfirmation = await showAlert(
      "Final Confirmation",
      "🚨 LAST WARNING: This will permanently erase your account and all associated data. This action cannot be reversed.\n\nType 'DELETE' to confirm:",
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
        }, 2000);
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
      <Text style={styles.title}>👤 My Profile</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={formData.username}
        onChangeText={(text) => setFormData({ ...formData, username: text })}
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={formData.email}
        onChangeText={(text) => setFormData({ ...formData, email: text })}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="New Password (optional)"
        secureTextEntry
        value={formData.password}
        onChangeText={(text) => setFormData({ ...formData, password: text })}
      />

      <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
        <Text style={styles.buttonText}>💾 Update Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.buttonText}>🗑 Delete Account</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eef2f5",
    padding: 20,
  },
  logoutButton: {
    backgroundColor: '#757575',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: "#1A237E",
    marginVertical: 15,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginVertical: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  updateButton: {
    backgroundColor: "#007AFF",
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
  },
  deleteButton: {
    backgroundColor: "#E53935",
    padding: 14,
    borderRadius: 10,
    marginTop: 15,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    textAlign: "center",
    fontSize: 16,
  },
});