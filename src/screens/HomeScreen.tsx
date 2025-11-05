import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen() {
  const { state, logout } = useAuth();
  const user = state.user;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {user?.name ?? 'User'}</Text>
      <Text style={styles.small}>{user?.email ?? user?.phone}</Text>

      <TouchableOpacity style={styles.button} onPress={logout}>
        <Text style={{ color: '#fff', textAlign: 'center' }}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, marginBottom: 8 },
  small: { color: '#666', marginBottom: 20 },
  button: { backgroundColor: '#ff3b30', padding: 12, borderRadius: 8 },
});
