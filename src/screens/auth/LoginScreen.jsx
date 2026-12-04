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
import Logo from '../../components/Logo';
import InputField from '../../components/InputField';
import GradientButton from '../../components/GradientButton';
import ErrorBanner from '../../components/ErrorBanner';
import {loginUser} from '../../services/authService';
import {validateLogin} from '../../utils/validators';
import {colors} from '../../theme';
export default function LoginScreen({navigation}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);
  const submit = async () => {
    const validation = validateLogin({email, password});
    if (validation) {
      setError(validation);
      return;
    }
    setError('');
    setLoading(true);
    try {
      await loginUser(email, password);
    } catch (e) {
      setError(e.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag">
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <LinearGradient colors={colors.gradient} style={s.header}>
            <Logo light />
            <Text style={s.tag}>Your voice. A better campus.</Text>
          </LinearGradient>
          <View style={s.card}>
            <Text style={s.heading}>Welcome back</Text>
            <Text style={s.sub}>Sign in to manage your complaints.</Text>
            <ErrorBanner message={error} />
            <InputField
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@university.edu"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              icon="email-outline"
              returnKeyType="next"
              autofocus={true}
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
              icon="lock-outline"
              inputRef={passwordRef}
              returnKeyType="go"
              onSubmitEditing={submit}
            />
            <TouchableOpacity
              style={s.forgot}
              onPress={() => navigation.navigate('ForgotPassword')}>
              <Text style={s.link}>Forgot password?</Text>
            </TouchableOpacity>
            <GradientButton
              title="Sign In"
              icon="login"
              loading={loading}
              onPress={submit}
            />
            <TouchableOpacity
              style={s.footer}
              onPress={() => navigation.navigate('Register')}>
              <Text style={s.sub}>
                New here? <Text style={s.link}>Create an account</Text>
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
    height: 290,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  tag: {color: '#E0E7FF', fontSize: 14, marginTop: 16},
  card: {
    marginHorizontal: 20,
    marginTop: -35,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 22,
    elevation: 5,
    shadowColor: '#111827',
    shadowOpacity: 0.08,
    shadowRadius: 15,
  },
  heading: {fontSize: 24, fontWeight: '800', color: colors.textPrimary},
  sub: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 7,
    marginBottom: 18,
  },
  forgot: {alignSelf: 'flex-end', marginTop: -4, marginBottom: 18},
  link: {color: colors.primary, fontWeight: '700'},
  footer: {alignItems: 'center', marginTop: 20},
});
