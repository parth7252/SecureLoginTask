
import React, { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { validateEmail, validatePhone } from '../utils/validation';
import { mockApi } from '../api/mockAuth';
import { RootStackParamList } from '../AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);

  const onSendOtp = useCallback(async () => {
    const isEmail = validateEmail(contact);
    const isPhone = validatePhone(contact);
    if (!isEmail && !isPhone) {
      Alert.alert('Invalid', 'Enter a valid email or phone number');
      return;
    }
    setLoading(true);
    try {
      const res = await mockApi.sendOtp(contact);

      Alert.alert('OTP Sent (dev only)', `OTP: ${res.otp}`);
      navigation.navigate('Otp', { contact });
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Unable to send OTP');
    } finally {
      setLoading(false);
    }
  }, [contact, navigation]);

  const onGoogle = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mockApi.googleSignIn();
      Alert.alert('Google Mock', `Signed in as ${res.profile.name}`);
    } catch (e: any) {
      Alert.alert('Google Sign-In Failed', e.message || 'Try again');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome</Text>

      <TextInput
        style={styles.input}
        placeholder="Email or phone"
        keyboardType="email-address"
        value={contact}
        onChangeText={setContact}
        accessibilityLabel="Email or phone input"
        autoCapitalize="none"
      />

      <TouchableOpacity style={styles.primary} onPress={onSendOtp} disabled={loading} accessibilityLabel="Login with Email or Phone">
        <Text style={styles.primaryText}>{loading ? 'Sending...' : 'Login with Email/Phone & OTP'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondary} onPress={onGoogle} accessibilityLabel="Continue with Google">
        <Text style={styles.secondaryText}>Continue with Google</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 28, marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 12 },
  primary: { backgroundColor: '#0a84ff', padding: 12, borderRadius: 8, marginBottom: 12 },
  primaryText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  secondary: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8 },
  secondaryText: { textAlign: 'center' },
});
