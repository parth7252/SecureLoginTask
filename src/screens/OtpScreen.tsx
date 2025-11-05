import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { mockApi } from '../api/mockAuth';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Otp'>;

export default function OtpScreen({ route, navigation }: Props) {
  const { contact } = route.params;
  const [otp, setOtp] = useState('');
  const [resendIn, setResendIn] = useState(60);
  const [loading, setLoading] = useState(false);
  const { loginWithToken } = useAuth();

  useEffect(() => {
    let t: any;
    if (resendIn > 0) t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const onVerify = async () => {
    if (otp.length !== 6) { Alert.alert('Invalid', 'Enter 6-digit code'); return; }
    setLoading(true);
    try {
      const res = await mockApi.verifyOtp(contact, otp);
      await loginWithToken(res.token, res.user);
      navigation.replace('Home');
    } catch (e: any) {
      Alert.alert('OTP Error', e.message || 'Unable to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (resendIn > 0) return;
    try {
      await mockApi.sendOtp(contact);
      setResendIn(60);
      Alert.alert('OTP Sent (dev only)', 'Check alert for OTP in dev');
    } catch (e: any) {
      Alert.alert('Resend Failed', e.message || 'Try later');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter 6-digit code sent to {contact}</Text>

      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="Enter OTP"
        value={otp}
        onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
        accessibilityLabel="OTP input"
      />

      <TouchableOpacity style={styles.verify} onPress={onVerify} disabled={loading}>
        <Text style={{ color: '#fff', textAlign: 'center' }}>{loading ? 'Verifying...' : 'Verify'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onResend} disabled={resendIn > 0} style={{ marginTop: 12 }}>
        <Text style={{ textAlign: 'center' }}>{resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 18, marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 18 },
  verify: { backgroundColor: '#0a84ff', padding: 12, borderRadius: 8 },
});
