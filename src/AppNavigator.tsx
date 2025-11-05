import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './screens/LoginScreen';
import OtpInputScreen from './screens/OtpInputScreen';
import HomeScreen from './screens/HomeScreen';
import { useAuth } from './context/AuthContext';

export type RootStackParamList = {
  Login: undefined;
  Otp: { contact: string; contactType : 'email' | 'phone' };
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { state } = useAuth();

  return (
    <NavigationContainer>
                      <Stack.Navigator screenOptions={{ headerShown: false }}>
                              {state.isAuthenticated ? (
                                <Stack.Screen name="Home" component={HomeScreen} />
                              ) : (
                                <>
                                  <Stack.Screen name="Login" component={LoginScreen} />
                                  <Stack.Screen name="Otp" component={OtpInputScreen} />
                                </>
                              )}
                      </Stack.Navigator>
    </NavigationContainer>
  );
}
