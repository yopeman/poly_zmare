import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useRouter, useFocusEffect } from 'expo-router';

// Types
interface Admin {
  _id: string;
  username: string;
  email: string;
}

interface FormData {
  username: string;
  email: string;
  password: string;
}

interface ApiResponse {
  success: boolean;
  data?: {
    admins: Admin[];
  };
  message?: string;
}

// Constants
const BASE_URL = 'http://localhost:7000';

export default function AdminManagement() {
  const { token, setToken, adminInfo } = useAuth();
  const router = useRouter();

  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({ 
    username: '', 
    email: '', 
    password: '' 
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});

  // Authentication guard
  useEffect(() => {
    if (!token) {
      router.replace('/login');
    }
  }, [token]);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (token) {
        fetchAdmins();
      }
    }, [token])
  );

  const fetchAdmins = async (showRefresh = false) => {
    try {
      showRefresh ? setRefreshing(true) : setLoading(true);
      
      const response = await fetch(`${BASE_URL}/api/auth/admins`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ApiResponse = await response.json();
      
      if (data.success && data.data) {
        setAdmins(data.data.admins);
      } else {
        throw new Error(data.message || 'Failed to fetch admins');
      }
    } catch (error) {
      console.error('Fetch admins error:', error);
      showAlert('Error', 'Failed to load admins. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    // Only validate password if we're creating new or it's not empty
    if (editingAdminId && formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEdit = (admin: Admin) => {
    setEditingAdminId(admin._id);
    setFormData({ 
      username: admin.username, 
      email: admin.email, 
      password: '' 
    });
    setErrors({});
  };

  const handleCancelEdit = () => {
    setEditingAdminId(null);
    setFormData({ username: '', email: '', password: '' });
    setErrors({});
  };

  const handleUpdate = async () => {
    if (!editingAdminId || !validateForm()) return;

    try {
      // Don't send password if it's empty
      const updateData = { ...formData };
      if (!updateData.password) {
        delete updateData.password;
      }

      const response = await fetch(
        `${BASE_URL}/api/auth/profile/${editingAdminId}`, 
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updateData),
        }
      );

      const data: ApiResponse = await response.json();

      if (data.success) {
        showAlert('Success', 'Admin updated successfully');
        handleCancelEdit();
        fetchAdmins();
      } else {
        throw new Error(data.message || 'Failed to update admin');
      }
    } catch (error) {
      console.error('Update error:', error);
      showAlert('Error', error.message || 'Server error. Please try again.');
    }
  };

  const handleDelete = async (admin: Admin) => {
    // Prevent self-deletion
    if (adminInfo?._id === admin._id) {
      showAlert('Error', 'You cannot delete your own account');
      return;
    }

    const confirmation = await showConfirmation(
      'Delete Admin',
      `Are you sure you want to delete ${admin.username}? This action cannot be undone.`
    );

    if (!confirmation) return;

    try {
      const response = await fetch(
        `${BASE_URL}/api/auth/delete/${admin._id}`,
        {
          method: 'DELETE',
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data: ApiResponse = await response.json();

      if (data.success) {
        showAlert('Success', 'Admin deleted successfully');
        fetchAdmins();
      } else {
        throw new Error(data.message || 'Failed to delete admin');
      }
    } catch (error) {
      console.error('Delete error:', error);
      showAlert('Error', error.message || 'Server error. Please try again.');
    }
  };

  // Helper functions for alerts
  const showAlert = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const showConfirmation = (title: string, message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (Platform.OS === 'web') {
        resolve(window.confirm(`${title}\n\n${message}`));
      } else {
        Alert.alert(
          title,
          message,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Delete', style: 'destructive', onPress: () => resolve(true) },
          ]
        );
      }
    });
  };

  const handleLogout = () => {
    setToken(null);
    router.replace('/login');
  };

  const renderAdminItem = ({ item }: { item: Admin }) => (
    <View style={styles.card}>
      {editingAdminId === item._id ? (
        <View style={styles.editForm}>
          <TextInput
            style={[styles.input, errors.username && styles.inputError]}
            placeholder="Username"
            value={formData.username}
            onChangeText={(text) => setFormData({ ...formData, username: text })}
            autoCapitalize="none"
          />
          {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}
          
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Email"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          
          <TextInput
            style={[styles.input, errors.password && styles.inputError]}
            placeholder="New Password (leave empty to keep current)"
            value={formData.password}
            onChangeText={(text) => setFormData({ ...formData, password: text })}
            secureTextEntry
            autoCapitalize="none"
          />
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={handleUpdate}>
              <Text style={styles.buttonText}>💾 Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelEdit}>
              <Text style={styles.buttonText}>✖ Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View>
          <Text style={styles.adminName}>{item.username}</Text>
          <Text style={styles.adminEmail}>{item.email}</Text>
          {adminInfo?._id === item._id && (
            <Text style={styles.currentUserBadge}>Current User</Text>
          )}
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={styles.editButton} 
              onPress={() => handleEdit(item)}
            >
              <Text style={styles.buttonText}>✏ Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.deleteButton, 
                adminInfo?._id === item._id && styles.disabledButton
              ]} 
              onPress={() => handleDelete(item)}
              disabled={adminInfo?._id === item._id}
            >
              <Text style={styles.buttonText}>🗑 Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading admins...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👨‍💼 Admin Management</Text>
      
      <FlatList
        data={admins}
        keyExtractor={(item) => item._id}
        renderItem={renderAdminItem}
        numColumns={Platform.OS === 'web' ? 2 : 1}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchAdmins(true)}
            colors={['#007AFF']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No admins found</Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/RegisterAdmin')}
        >
          <Text style={styles.addButtonText}>➕ Register New Admin</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>🚪 Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f7fa',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1A237E',
    marginVertical: 16,
  },
  list: {
    paddingBottom: 16,
  },
  card: {
    flex: 1,
    margin: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  editForm: {
    flex: 1,
  },
  adminName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  adminEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  currentUserBadge: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 6,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#E53935',
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 6,
  },
  disabledButton: {
    backgroundColor: '#9E9E9E',
    opacity: 0.6,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 6,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#9E9E9E',
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 6,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 14,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#E1E5E9',
    marginBottom: 8,
  },
  inputError: {
    borderColor: '#E53935',
  },
  errorText: {
    color: '#E53935',
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  footer: {
    gap: 12,
    paddingTop: 8,
  },
  addButton: {
    backgroundColor: '#1976D2',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#757575',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});