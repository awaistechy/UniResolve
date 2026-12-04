import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import {auth, firestore} from '../../services/firebase';
import {logout, updateProfile} from '../../services/authService';
import {colors} from '../../theme';
export default function ProfileScreen() {
  const user = auth().currentUser;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(
    () =>
      firestore()
        .collection('users')
        .doc(user.uid)
        .onSnapshot(
          d => {
            const data = d.exists ? d.data() : null;
            setProfile(data);
            setName(data?.name || '');
            setRollNumber(data?.rollNumber || '');
            setLoading(false);
          },
          () => setLoading(false),
        ),
    [user.uid],
  );
  const saveProfile = async () => {
    if (name.trim().length < 3) {
      setError('Name must contain at least 3 characters.');
      return;
    }
    if (!rollNumber.trim()) {
      setError('Roll number is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateProfile(user.uid, {
        name: name.trim(),
        rollNumber: rollNumber.trim(),
      });
      setEditing(false);
    } catch (e) {
      setError('Unable to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  const confirmLogout = () =>
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () =>
          logout().catch(() =>
            Alert.alert('Error', 'Unable to sign out. Try again.'),
          ),
      },
    ]);
  const row = (icon, title, onPress, subtitle) => (
    <TouchableOpacity style={s.row} onPress={onPress}>
      <View style={s.rowIcon}>
        <Icon name={icon} size={21} color={colors.primary} />
      </View>
      <View style={{flex: 1}}>
        <Text style={s.rowTitle}>{title}</Text>
        {subtitle ? <Text style={s.rowSub}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-right" size={21} color={colors.textTertiary} />
    </TouchableOpacity>
  );
  return (
    <ScreenShell title="My profile" subtitle="Your account and preferences">
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{margin: 30}} />
      ) : (
        <>
          <View style={s.card}>
            <View style={s.avatar}>
              <Text style={s.initials}>
                {(profile?.name || 'U')
                  .split(' ')
                  .map(n => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </Text>
            </View>
            <Text style={s.name}>{profile?.name || 'Student'}</Text>
            <Text style={s.email}>{profile?.email || user.email}</Text>
            <View style={s.roll}>
              <Icon
                name="card-account-details-outline"
                size={17}
                color={colors.primary}
              />
              <Text style={s.rollText}>
                {profile?.rollNumber || 'Roll number not set'}
              </Text>
            </View>
          </View>
          {editing ? (
            <View style={s.editCard}>
              <Text style={s.editLabel}>Full name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                style={s.editInput}
              />
              <Text style={s.editLabel}>Roll number</Text>
              <TextInput
                value={rollNumber}
                onChangeText={setRollNumber}
                style={s.editInput}
              />
              {error ? <Text style={s.editError}>{error}</Text> : null}
              <TouchableOpacity
                style={s.save}
                onPress={saveProfile}
                disabled={saving}>
                <Text style={s.saveText}>
                  {saving ? 'Saving...' : 'Save profile'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
          <View style={s.menu}>
            {row(
              'account-edit-outline',
              editing ? 'Cancel edit' : 'Edit profile',
              () => {
                setEditing(!editing);
                setError('');
              },
            )}
            {row('help-circle-outline', 'Help & support', () =>
              Alert.alert(
                'Help & support',
                'For urgent issues, contact your university administration.',
              ),
            )}
            {row('information-outline', 'About Uni Resolve', () =>
              Alert.alert(
                'Uni Resolve',
                'AI-powered university complaint management.',
              ),
            )}
            {row(
              'logout',
              'Log out',
              confirmLogout,
              'Sign out from this device',
            )}
          </View>
        </>
      )}
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 18,
    elevation: 3,
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  initials: {fontSize: 26, fontWeight: '800', color: colors.primary},
  name: {fontSize: 20, fontWeight: '800', color: colors.textPrimary},
  email: {fontSize: 13, color: colors.textSecondary, marginTop: 5},
  roll: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
  },
  rollText: {fontSize: 12, color: colors.primary, fontWeight: '700'},
  menu: {backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 16},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {fontSize: 14, fontWeight: '700', color: colors.textPrimary},
  rowSub: {fontSize: 12, color: colors.textSecondary, marginTop: 4},
  editCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  editLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  editInput: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  editError: {color: colors.error, fontSize: 12, marginBottom: 10},
  save: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {color: '#fff', fontWeight: '700'},
});
