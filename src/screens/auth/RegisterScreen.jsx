import React, {useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import InputField from '../../components/InputField';
import GradientButton from '../../components/GradientButton';
import ErrorBanner from '../../components/ErrorBanner';
import {registerUser} from '../../services/authService';
import {validateRegistration} from '../../utils/validators';
import {colors} from '../../theme';
export default function RegisterScreen({navigation}) {
  const [form, setForm] = useState({
    name: '',
    rollNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const rollNumberRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const change = (key, value) => setForm(old => ({...old, [key]: value}));
  const submit = async () => {
    const e = validateRegistration(form);
    if (e) {
      setError(e);
      return;
    }
    setError('');
    setLoading(true);
    try {
      await registerUser(form);
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <LinearGradient colors={colors.gradient} style={s.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={s.back}>
              <Icon name="arrow-left" size={23} color="#fff" />
            </TouchableOpacity>
            <Text style={s.title}>Create account</Text>
            <Text style={s.subtitle}>Join your campus community</Text>
          </LinearGradient>
          <View style={s.card}>
            <ErrorBanner message={error} />
            <InputField
              label="Full name"
              value={form.name}
              onChangeText={v => change('name', v)}
              placeholder="Your full name"
              icon="account-outline"
              autoCapitalize="words"
              returnKeyType="next"
              autofocus={true}
              onSubmitEditing={() => rollNumberRef.current?.focus()}
            />
            <InputField
              label="Roll number"
              value={form.rollNumber}
              onChangeText={v => change('rollNumber', v)}
              placeholder="e.g. 23-ARID-0000"
              icon="card-account-details-outline"
              autoCapitalize="characters"
              inputRef={rollNumberRef}
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
            />
            <InputField
              label="Email address"
              value={form.email}
              onChangeText={v => change('email', v)}
              placeholder="you@university.edu"
              keyboardType="email-address"
              icon="email-outline"
              inputRef={emailRef}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <InputField
              label="Password"
              value={form.password}
              onChangeText={v => change('password', v)}
              placeholder="At least 6 characters"
              secureTextEntry
              icon="lock-outline"
              inputRef={passwordRef}
              returnKeyType="next"
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            />
            <InputField
              label="Confirm password"
              value={form.confirmPassword}
              onChangeText={v => change('confirmPassword', v)}
              placeholder="Re-enter password"
              secureTextEntry
              icon="lock-check-outline"
              inputRef={confirmPasswordRef}
              returnKeyType="done"
              onSubmitEditing={submit}
            />
            <GradientButton
              title="Create Account"
              icon="account-plus-outline"
              loading={loading}
              onPress={submit}
            />
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={s.footer}>
              <Text style={s.foottext}>
                Already have an account?{' '}
                <Text style={{color: colors.primary, fontWeight: '700'}}>
                  Sign in
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.background},
  header: {
    padding: 22,
    paddingBottom: 60,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  back: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {fontSize: 27, fontWeight: '800', color: '#fff'},
  subtitle: {fontSize: 14, color: '#E0E7FF', marginTop: 6},
  card: {
    flex: 1,
    marginHorizontal: 18,
    marginTop: -35,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },
  footer: {alignItems: 'center', marginTop: 18},
  foottext: {fontSize: 13, color: colors.textSecondary},
});
