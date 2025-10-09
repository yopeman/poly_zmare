import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Button,
  ActivityIndicator,
  Platform,
  ScrollView
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';

export default function AdminManagement() {
  const { token, setToken, adminInfo } = useAuth();
  const router = useRouter();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [isMounted, setIsMounted] = useState(false);

  const BASE_URL =
    Platform.OS === 'web'
      ? 'http://localhost:7000'
      : 'http://192.168.42.126:7000';

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    if (isMounted && !token) router.replace('/login');
  }, [isMounted, token]);

  useEffect(() => {
    if (token) fetchAdmins();
  }, [token]);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/api/auth/admins`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setAdmins(data.data.admins);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    router.replace('/login');
  };

  const handleEdit = (admin: any) => {
    setEditingAdminId(admin._id);
    setFormData({ username: admin.username, email: admin.email, password: '' });
  };

  const handleUpdate = async () => {
    if (!editingAdminId) return;

    try {
      const res = await fetch(`${BASE_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        Alert.alert('✅ Success', 'Admin updated successfully');
        setEditingAdminId(null);
        setFormData({ username: '', email: '', password: '' });
        fetchAdmins();
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Server error. Try again.');
    }
  };

  const handleDelete = async (id: string) => {
    console.log('Delete triggered for ID:', id);

    if (Platform.OS === 'web') {
      const confirmDelete = window.confirm(`Are you sure you want to delete admin ID: ${id}?`);
      if (!confirmDelete) return;
    } else {
      const confirmDelete = await new Promise((resolve) => {
        Alert.alert(
          'Confirm Delete',
          `Are you sure you want to delete admin ID: ${id}?`,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Yes', style: 'destructive', onPress: () => resolve(true) },
          ]
        );
      });
      if (!confirmDelete) return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/auth/delete/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (data.success) {
        Platform.OS === 'web'
          ? alert('✅ Admin deleted successfully')
          : Alert.alert('Deleted', 'Admin deleted successfully');
        fetchAdmins();
      } else {
        const errorMsg = data.message || 'Failed to delete admin';
        Platform.OS === 'web'
          ? alert(`❌ Error: ${errorMsg}`)
          : Alert.alert('Error', errorMsg);
      }
    } catch (err) {
      console.error('Fetch ERROR:', err);
      Platform.OS === 'web'
        ? alert('Server error. Try again.')
        : Alert.alert('Error', 'Server error. Try again.');
    }
  };

  const renderAdmin = ({ item }: any) => (
    <View style={styles.card}>
      {editingAdminId === item._id ? (
        <View>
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
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={formData.password}
            onChangeText={(text) => setFormData({ ...formData, password: text })}
            secureTextEntry
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={handleUpdate}>
              <Text style={styles.buttonText}>💾 Save</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setEditingAdminId(null)}>
              <Text style={styles.buttonText}>✖ Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View>
          <Text style={styles.adminName}>{item.username}</Text>
          <Text style={styles.adminEmail}>{item.email}</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
              <Text style={styles.buttonText}>✏ Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item._id)}>
              <Text style={styles.buttonText}>🗑 Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  if (!isMounted || !token) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👨‍💼 Admin Management</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : (
        <FlatList
          data={admins}
          keyExtractor={(item) => item._id}
          renderItem={renderAdmin}
          numColumns={2}
          contentContainerStyle={styles.list}
        />
      )}
      <View style={{ marginVertical: 15 }}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/RegisterAdmin')}>
          <Text style={styles.addButtonText}>➕ Register New Admin</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#eef2f5',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    color: '#1A237E',
    marginVertical: 10,
  },
  list: { paddingBottom: 20 },
  card: {
    flex: 1,
    margin: 8,
    padding: 15,
    borderRadius: 16,
    backgroundColor: '#fff',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 2, height: 2 },
    shadowRadius: 6,
  },
  adminName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  adminEmail: {
    fontSize: 15,
    color: '#666',
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 6,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#E53935',
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 6,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 6,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#9E9E9E',
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 6,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 8,
  },
  addButton: {
    backgroundColor: '#1976D2',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#757575',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});
