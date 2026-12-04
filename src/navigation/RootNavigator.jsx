import React, {useEffect, useState} from 'react';
import {View, ActivityIndicator, StyleSheet, Alert} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {NavigationContainer} from '@react-navigation/native';
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import StudentTabs from './StudentTabs';
import AdminStack from './AdminStack';
import {auth, firestore} from '../services/firebase';
import {
  registerForNotifications,
  refreshNotificationToken,
  listenForegroundMessages,
} from '../services/notificationService';
import {colors} from '../theme';
const Stack = createNativeStackNavigator();
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}
export default function RootNavigator() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    let stopTokenRefresh;
    const unsub = auth().onAuthStateChanged(async current => {
      stopTokenRefresh?.();
      stopTokenRefresh = undefined;
      setUser(current);
      if (current) {
        setChecking(true);
        try {
          const doc = await firestore()
            .collection('users')
            .doc(current.uid)
            .get();
          setProfile(doc.exists ? doc.data() : null);
          if (doc.exists && doc.data().isActive !== false) {
            registerForNotifications(current.uid);
            stopTokenRefresh = refreshNotificationToken(current.uid);
          }
        } catch (error) {
          setProfile(null);
        } finally {
          setChecking(false);
          setInitializing(false);
        }
      } else {
        setProfile(null);
        setInitializing(false);
      }
    });
    return () => {
      unsub();
      stopTokenRefresh?.();
    };
  }, []);
  useEffect(
    () =>
      listenForegroundMessages(message =>
        Alert.alert(message.title, message.body),
      ),
    [],
  );
  if (initializing || checking) return <SplashScreen />;
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false, animation: 'fade'}}>
        {!user ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : profile?.role === 'admin' || profile?.role === 'staff' ? (
          <Stack.Screen name="Admin">
            {screenProps => (
              <AdminStack
                {...screenProps}
                isAdministrator={profile?.role === 'admin'}
              />
            )}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Student" component={StudentTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
const s = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
