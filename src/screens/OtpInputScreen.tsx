import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../AppNavigator';
import { mockApi } from '../api/mockAuth';
import { useAuth } from '../context/AuthContext';

let SmsRetriever: any = null;
try {
  SmsRetriever = require('react-native-sms-retriever').default;
} catch (e) {
  SmsRetriever = null;
}

type Props = NativeStackScreenProps<RootStackParamList, 'Otp'>;

export default function OtpInputScreen({ route, navigation }: Props) {
  const { contact, contactType } = route.params;
  const inputsRef = useRef<Array<TextInput | null>>([]);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendIn, setResendIn] = useState<number>(60);
  const [loading, setLoading] = useState(false);
  const { loginWithToken } = useAuth();

  useEffect(() => {
    let t: any = null;
    if (resendIn > 0) t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  useEffect(() => {
    let unsub: (() => void) | null = null;
    if (Platform.OS === 'android' && SmsRetriever) {
      SmsRetriever.startSmsRetriever()
        .then(() => SmsRetriever.addSmsListener((event: any) => {

            const message = event.message || '';
          const matched = message.match(/\b(\d{6})\b/);
          if (matched) {
            const code = matched[1];
            const arr = code.split('');
            setDigits(arr);
            SmsRetriever.removeSmsListener();
            unsub = null;
          }
        }))
        .catch(() => {
        });
    }
    return () => {
      try {
        SmsRetriever && SmsRetriever.removeSmsListener();
      } catch {}
      if (unsub) unsub();
    };
  }, []);

  const onChangeDigit = (val: string, idx: number) => {
    const v = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = v;
    setDigits(next);
    if (v && idx < 5) inputsRef.current[idx + 1]?.focus();
    if (!v && idx > 0) inputsRef.current[idx - 1]?.focus();
  };

  const otpValue = digits.join('');

  const onVerify = async () => {
    if (otpValue.length !== 6) {
      Alert.alert('Invalid', 'Enter the 6-digit code');
      return;
    }
    setLoading(true);
    try {
      const res = await mockApi.verifyOtp(contact, otpValue);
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
      const res = await mockApi.sendOtp(contact, contactType);
      setResendIn(60);
      Alert.alert('OTP Sent (dev)', `OTP: ${res.otp}`);
    } catch (e: any) {
      Alert.alert('Resend failed', e.message || 'Try later');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter the 6-digit code sent to {contact}</Text>

      <View style={styles.otpRow}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(r) => (inputsRef.current[i] = r)}
            value={d}
            onChangeText={(t) => onChangeDigit(t, i)}
            keyboardType="number-pad"
            maxLength={1}
            style={styles.otpInput}
            accessibilityLabel={`OTP digit ${i + 1}`}
            textContentType="oneTimeCode" 
            importantForAutofill="yes"
          />
        ))}
      </View>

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
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 18, marginBottom: 20 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  otpInput: { width: 44, height: 56, textAlign: 'center', fontSize: 22, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 },
  verify: { backgroundColor: '#0a84ff', padding: 12, borderRadius: 8 },
});
