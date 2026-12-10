import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import InputField from '../../components/InputField';
import GradientButton from '../../components/GradientButton';
import ErrorBanner from '../../components/ErrorBanner';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {sendPasswordReset} from '../../services/authService';
import {colors} from '../../theme';
export default function ForgotPasswordScreen({navigation}) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <ScreenShell
      title="Reset password"
      subtitle="Get back into your account"
      left={<TouchableOpacity accessibilityRole="button" accessibilityLabel="Back to login" onPress={() => navigation.navigate('Login')} style={s.back}><Icon name="arrow-left" size={23} color="#fff" /></TouchableOpacity>}>
      <View style={s.card}>
        {sent ? (
          <>
            <View style={s.icon}>
              <Icon
                name="email-check-outline"
                size={40}
                color={colors.success}
              />
            </View>
            <Text style={s.title}>Check your inbox</Text>
            <Text style={s.desc}>
              If an account exists for {email}, a password reset link has been
              sent.
            </Text>
            <GradientButton
              title="Back to sign in"
              onPress={() => navigation.navigate('Login')}
            />
          </>
        ) : (
          <>
            <Text style={s.desc}>
              Enter the email address associated with your account and we’ll
              send you a reset link.
            </Text>
            <ErrorBanner message={error} />
            <InputField
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@university.edu"
              keyboardType="email-address"
              icon="email-outline"
            />
            <GradientButton
              title="Send reset link"
              icon="email-send-outline"
              loading={loading}
              onPress={submit}
            />
          </>
        )}
      </View>
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  card: {backgroundColor: '#fff', borderRadius: 18, padding: 20, elevation: 3},
  back: {width: 40, height: 40, justifyContent: 'center', marginRight: 10, marginLeft: -8},
  icon: {
    alignSelf: 'center',
    padding: 18,
    backgroundColor: '#D1FAE5',
    borderRadius: 50,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: 20,
  },
});
