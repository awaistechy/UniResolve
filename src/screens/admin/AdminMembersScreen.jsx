import React, {useRef, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import InputField from '../../components/InputField';
import GradientButton from '../../components/GradientButton';
import ErrorBanner from '../../components/ErrorBanner';
import {createManagedUser} from '../../services/adminService';
import {colors} from '../../theme';

const ROLES = [
  {value: 'student', label: 'Student'},
  {value: 'staff', label: 'Staff'},
  {value: 'admin', label: 'Admin'},
];

export default function AdminMembersScreen() {
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const rollRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const submit = async () => {
    if (name.trim().length < 3) {
      setError('Enter a name with at least 3 characters.');
      return;
    }
    if (role === 'student' && !rollNumber.trim()) {
      setError('Enter the student roll number.');
      return;
    }
    if (password.length < 6) {
      setError('The temporary password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await createManagedUser({
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });
      setSuccess(`${roleLabel(role)} account created. Share the temporary password securely.`);
      setName('');
      setRollNumber('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setRole('student');
    } catch (requestError) {
      setError(requestError.message || 'Unable to create the account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell title="Add members" subtitle="Create student and university staff accounts">
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account details</Text>
        <Text style={styles.help}>
          Choose a role and create a sign-in account for this person.
        </Text>
        <ErrorBanner message={error} />
        {success ? <Text style={styles.success}>{success}</Text> : null}

        <Text style={styles.label}>ACCOUNT ROLE</Text>
        <View style={styles.roles}>
          {ROLES.map(item => {
            const selected = role === item.value;
            return (
              <TouchableOpacity
                key={item.value}
                accessibilityRole="radio"
                accessibilityState={{selected}}
                onPress={() => setRole(item.value)}
                style={[styles.role, selected && styles.selectedRole]}>
                <Text style={[styles.roleText, selected && styles.selectedRoleText]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <InputField
          label="Full name"
          value={name}
          onChangeText={setName}
          placeholder="Name"
          icon="account-outline"
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => rollRef.current?.focus()}
        />
        <InputField
          label={role === 'student' ? 'Student roll number' : 'Roll number (optional)'}
          value={rollNumber}
          onChangeText={setRollNumber}
          placeholder="e.g. 23-ARID-0000"
          icon="card-account-details-outline"
          autoCapitalize="characters"
          inputRef={rollRef}
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <InputField
          label="Email address"
          value={email}
          onChangeText={setEmail}
          placeholder="name@university.edu"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          icon="email-outline"
          inputRef={emailRef}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <InputField
          label="Temporary password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secureTextEntry
          icon="lock-outline"
          inputRef={passwordRef}
          returnKeyType="next"
          onSubmitEditing={() => confirmPasswordRef.current?.focus()}
        />
        <InputField
          label="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter temporary password"
          secureTextEntry
          icon="lock-check-outline"
          inputRef={confirmPasswordRef}
          returnKeyType="done"
          onSubmitEditing={submit}
        />

        <GradientButton
          title="Create account"
          icon="account-plus-outline"
          loading={loading}
          onPress={submit}
        />
        <Text style={styles.footer}>
          Only administrators can create accounts or assign the admin role.
        </Text>
      </View>
    </ScreenShell>
  );
}

function roleLabel(role) {
  return ROLES.find(item => item.value === role)?.label || 'User';
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    elevation: 2,
  },
  sectionTitle: {fontSize: 18, fontWeight: '800', color: colors.textPrimary},
  help: {fontSize: 13, lineHeight: 19, color: colors.textSecondary, marginTop: 5, marginBottom: 16},
  label: {fontSize: 11, fontWeight: '800', letterSpacing: 0.5, color: colors.textTertiary, marginBottom: 8},
  roles: {flexDirection: 'row', gap: 8, marginBottom: 18},
  role: {flex: 1, paddingVertical: 11, borderWidth: 1, borderColor: colors.border, borderRadius: 11, alignItems: 'center'},
  selectedRole: {backgroundColor: colors.primaryLight, borderColor: colors.primary},
  roleText: {fontSize: 12, color: colors.textSecondary, fontWeight: '700'},
  selectedRoleText: {color: colors.primary},
  success: {backgroundColor: '#ECFDF5', borderRadius: 10, padding: 11, marginBottom: 14, color: '#047857', fontSize: 13, lineHeight: 18},
  footer: {fontSize: 11, lineHeight: 16, color: colors.textTertiary, textAlign: 'center', marginTop: 12},
});
