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
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from '../contexts/AuthContext';
import { useRouter, useFocusEffect } from 'expo-router';
import { BASE_URL } from "@/constants/baseurl";

const { width } = Dimensions.get('window');

export default function AdminManagement() {
  const { token, setToken, adminInfo } = useAuth();
  const router = useRouter();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [formData, setFormData] = useState({ 
    username: '', 
    email: '', 
    password: '' 
  });
  const [errors, setErrors] = useState({});

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    // Entrance animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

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

      const data = await response.json();
      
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

  const validateForm = () => {
    const newErrors = {};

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

  const handleEdit = (admin) => {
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

      const data = await response.json();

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

  const handleDelete = async (admin) => {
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

      const data = await response.json();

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
  const showAlert = (title, message) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const showConfirmation = (title, message) => {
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

  const renderAdminItem = ({ item }) => (
    <View style={styles.card}>
      {editingAdminId === item._id ? (
        <View style={styles.editForm}>
          <TextInput
            style={[styles.input, errors.username && styles.inputError]}
            placeholder="Username"
            placeholderTextColor="#71717a"
            value={formData.username}
            onChangeText={(text) => setFormData({ ...formData, username: text })}
            autoCapitalize="none"
          />
          {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}
          
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Email"
            placeholderTextColor="#71717a"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          
          <TextInput
            style={[styles.input, errors.password && styles.inputError]}
            placeholder="New Password (leave empty to keep current)"
            placeholderTextColor="#71717a"
            value={formData.password}
            onChangeText={(text) => setFormData({ ...formData, password: text })}
            secureTextEntry
            autoCapitalize="none"
          />
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={handleUpdate}>
              <Ionicons name="checkmark" size={16} color="#fff" />
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelEdit}>
              <Ionicons name="close" size={16} color="#fff" />
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View>
          <View style={styles.adminHeader}>
            <View style={styles.adminInfo}>
              <Text style={styles.adminName}>{item.username}</Text>
              <Text style={styles.adminEmail}>{item.email}</Text>
            </View>
            {adminInfo?._id === item._id && (
              <View style={styles.currentUserBadge}>
                <Ionicons name="person" size={12} color="#3b82f6" />
                <Text style={styles.currentUserText}>You</Text>
              </View>
            )}
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={styles.editButton} 
              onPress={() => handleEdit(item)}
            >
              <Ionicons name="create" size={16} color="#fff" />
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.deleteButton, 
                adminInfo?._id === item._id && styles.disabledButton
              ]} 
              onPress={() => handleDelete(item)}
              disabled={adminInfo?._id === item._id}
            >
              <Ionicons name="trash" size={16} color="#fff" />
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading admins...</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name="shield-checkmark" size={32} color="#3b82f6" />
          </View>
          <Text style={styles.title}>Admin Management</Text>
          <Text style={styles.subtitle}>Manage administrator accounts and permissions</Text>
        </View>
      </View>

      {/* Admin List */}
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
            colors={['#3b82f6']}
            tintColor="#3b82f6"
            progressBackgroundColor="#1a1a1a"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#374151" />
            <Text style={styles.emptyStateTitle}>No Admins Found</Text>
            <Text style={styles.emptyStateText}>
              Get started by registering a new administrator
            </Text>
          </View>
        }
      />

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push('/admin_register')}
        >
          <Ionicons name="person-add" size={20} color="#000" />
          <Text style={styles.primaryButtonText}>Register New Admin</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out" size={20} color="#9ca3af" />
          <Text style={styles.secondaryButtonText}>Logout</Text>
        </TouchableOpacity> */}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#d1d5db',
    fontWeight: '500',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  headerContent: {
    alignItems: 'center',
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  list: {
    padding: 16,
    paddingBottom: 120,
  },
  card: {
    flex: 1,
    margin: 8,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  editForm: {
    flex: 1,
  },
  adminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  adminInfo: {
    flex: 1,
  },
  adminName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  adminEmail: {
    fontSize: 14,
    color: '#9ca3af',
  },
  currentUserBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  currentUserText: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
    marginLeft: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10b981',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 6,
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 6,
  },
  disabledButton: {
    backgroundColor: '#374151',
    opacity: 0.6,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 6,
  },
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6b7280',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  input: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    marginBottom: 12,
  },
  inputError: {
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#000',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#1a1a1a',
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },
  primaryButtonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#374151',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#9ca3af',
    fontWeight: '600',
    fontSize: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    paddingVertical: 80,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
  },
});