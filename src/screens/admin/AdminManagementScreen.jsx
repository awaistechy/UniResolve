import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import {firestore} from '../../services/firebase';
import {DEPARTMENT_IDS} from '../../utils/constants';
import {colors} from '../../theme';

const LABELS = {
  Academic: 'Academic Affairs',
  Hostel: 'Hostel Management',
  Transport: 'Transport Services',
  'IT Support': 'IT Support',
  Facilities: 'Classroom Facilities',
  Maintenance: 'Campus Maintenance',
};
export default function AdminManagementScreen() {

  const [departments, setDepartments] = useState([]);
  const [editing, setEditing] = useState(null);
  const [headName, setHeadName] = useState('');
  const [headEmail, setHeadEmail] = useState('');
  const [staff, setStaff] = useState([]);
  useEffect(
    () =>
      firestore()
        .collection('departments')
        .onSnapshot(
          s => setDepartments(s.docs.map(d => ({id: d.id, ...d.data()}))),
          () => {},
        ),
    [],
  );
  useEffect(
    () =>
      firestore()
        .collection('users')
        .where('role', '==', 'staff')
        .onSnapshot(
          s => setStaff(s.docs.map(d => ({id: d.id, ...d.data()}))),
          () => {},
        ),
    [],
  );
  const save = async () => {
    if (headName.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(headEmail.trim()))
      return Alert.alert(
        'Check details',
        'Enter the department head name and a valid email.',
      );
    try {
      await firestore()
        .collection('departments')
        .doc(editing)
        .set(
          {
            name: LABELS[editing] || editing,
            headName: headName.trim(),
            headEmail: headEmail.trim().toLowerCase(),
            updatedAt: firestore.FieldValue.serverTimestamp(),
          },
          {merge: true},
        );
      setEditing(null);
    } catch (e) {
      Alert.alert('Could not save', e.message);
    }
  };
  return (
    <ScreenShell
      title="Departments & Staff"
      subtitle="Manage department contacts and staff accounts">
      {DEPARTMENT_IDS.map(id => {
        const d = departments.find(x => x.id === id) || {};
        return (
          <View style={s.card} key={id}>
            <View style={s.row}>
              <Icon name="school-outline" size={24} color={colors.primary} />
              <Text style={s.name}>{LABELS[id] || id}</Text>
              <TouchableOpacity
                onPress={() => {
                  setEditing(id);
                  setHeadName(d.headName || '');
                  setHeadEmail(d.headEmail || '');
                }}>
                <Icon name="pencil" size={23} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={s.detail}>Head: {d.headName || 'Not set'}</Text>
            <Text style={[s.detail, !d.headEmail && {color: colors.error}]}>
              {d.headEmail || 'Head email not set'}
            </Text>
          </View>
        );
      })}

      <Text style={s.help}>Staff accounts registered in UniResolve.</Text>
      {staff.map(x => (
        <View style={s.card} key={x.id}>
          <Text style={s.name}>{x.name || 'Staff member'}</Text>
          <Text style={s.detail}>{x.email || 'No email'}</Text>
        </View>
      ))}

      {editing ? (
        <View style={s.overlay}>
          <View style={s.modal}>
            <Text style={s.name}>Department Head · {LABELS[editing]}</Text>
            <Text style={s.label}>Head name</Text>
            <TextInput
              style={s.input}
              value={headName}
              onChangeText={setHeadName}
              placeholder="e.g. Dr. Ahmed Khan"
            />
            <Text style={s.label}>Head email</Text>
            <TextInput
              style={s.input}
              value={headEmail}
              onChangeText={setHeadEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="head@example.com"
            />
            <TouchableOpacity style={s.save} onPress={save}>
              <Text style={{color: '#fff', fontWeight: '700'}}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setEditing(null)}>
              <Text style={s.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  tabs: {flexDirection: 'row', gap: 9, marginBottom: 14},
  tab: {
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  active: {backgroundColor: colors.primary, borderColor: colors.primary},
  tabText: {fontSize: 14, fontWeight: '700', color: colors.textPrimary},
  help: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },
  row: {flexDirection: 'row', alignItems: 'center', gap: 12},
  name: {flex: 1, fontSize: 17, fontWeight: '800', color: colors.textPrimary},
  detail: {fontSize: 14, color: colors.textSecondary, marginTop: 10},
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0008',
    justifyContent: 'center',
    padding: 18,
  },
  modal: {backgroundColor: '#fff', borderRadius: 18, padding: 20},
  label: {fontWeight: '700', marginTop: 16, color: colors.textPrimary},
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 13,
    marginTop: 7,
    color: colors.textPrimary,
  },
  save: {
    marginTop: 20,
    padding: 14,
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  cancel: {textAlign: 'center', marginTop: 14, color: colors.textSecondary},
});
