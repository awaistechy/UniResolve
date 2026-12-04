import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import StatusBadge from '../../components/StatusBadge';
import GradientButton from '../../components/GradientButton';
import ErrorBanner from '../../components/ErrorBanner';
import {auth, firestore} from '../../services/firebase';
import {
  listenComplaint,
  listenComplaintUpdates,
  updateComplaintAsAdmin,
} from '../../services/complaintService';
import {STATUSES} from '../../utils/constants';
import {colors} from '../../theme';
export default function AdminComplaintDetail({route}) {
  const {complaintId} = route.params;
  const [item, setItem] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [status, setStatus] = useState('Pending');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const a = listenComplaint(
      complaintId,
      x => {
        setItem(x);
        if (x) {
          setStatus(x.status || 'Pending');
          setResponse(x.adminResponse || '');
        }
        setLoading(false);
      },
      () => {
        setError('Could not load complaint details.');
        setLoading(false);
      },
    );
    const b = listenComplaintUpdates(complaintId, setUpdates, () =>
      setError('Could not load history.'),
    );
    return () => {
      a();
      b();
    };
  }, [complaintId]);
  const save = async () => {
    if (!item) return;
    setError('');
    setSaving(true);
    try {
      const snap = await firestore()
        .collection('users')
        .doc(auth().currentUser.uid)
        .get();
      const admin = {uid: auth().currentUser.uid, ...(snap.data() || {})};
      await updateComplaintAsAdmin({
        complaint: item,
        admin,
        status,
        response,
        note: response.trim(),
      });
      Alert.alert(
        'Saved',
        'Complaint updated. A push notification will be sent to the student.',
      );
    } catch (e) {
      setError(
        e.message ||
          'Unable to save changes. Check permissions and connection.',
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <ScreenShell
      title="Manage complaint"
      subtitle="Review, respond and update status">
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{margin: 30}} />
      ) : item ? (
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={s.card}>
            <View style={s.row}>
              <Text style={s.title}>{item.title}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={s.desc}>{item.description}</Text>
            <Text style={s.label}>
              Department · {item.classificationStatus === 'queued'
                ? 'AI routing…'
                : item.classificationStatus === 'failed'
                  ? 'Needs review'
                  : item.finalDepartment || item.department}
            </Text>
            {item.classificationStatus === 'complete' ? (
              <Text style={s.label}>
                Department email · {item.emailStatus || 'Processing'}
              </Text>
            ) : null}
            <Text style={s.label}>Submitted by</Text>
            <Text style={s.value}>
              {item.studentName} ({item.studentRoll})
            </Text>
            <Text style={s.value}>{item.studentId}</Text>
            <Text style={s.label}>Priority: {item.priority || 'Medium'}</Text>
            {item.imageUrls?.length ? (
              <View style={s.images}>
                {item.imageUrls.map((uri, i) => (
                  <Image key={uri || i} source={{uri}} style={s.image} />
                ))}
              </View>
            ) : null}
          </View>
          <View style={s.card}>
            <Text style={s.section}>Update status</Text>
            <View style={s.statuses}>
              {STATUSES.map(v => (
                <TouchableOpacity
                  key={v}
                  onPress={() => setStatus(v)}
                  style={[s.statusButton, status === v && s.statusActive]}>
                  <Text
                    style={[s.statusText, status === v && s.statusTextActive]}>
                    {v}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={s.label}>Response to student</Text>
            <TextInput
              value={response}
              onChangeText={setResponse}
              placeholder="Write an update or resolution details..."
              placeholderTextColor={colors.textTertiary}
              multiline
              textAlignVertical="top"
              style={s.input}
            />
            <ErrorBanner message={error} />
            <GradientButton
              title="Save & Notify Student"
              icon="bell-check-outline"
              loading={saving}
              onPress={save}
            />
          </View>
          <View style={s.card}>
            <Text style={s.section}>Previous updates</Text>
            {updates.length ? (
              updates.map(u => (
                <View key={u.id} style={s.history}>
                  <Text style={s.historyTitle}>
                    {u.newStatus} · {u.performedByName}
                  </Text>
                  {u.note ? <Text style={s.desc}>{u.note}</Text> : null}
                  <Text style={s.date}>
                    {u.createdAt?.toDate
                      ? u.createdAt.toDate().toLocaleString()
                      : 'Recently'}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={s.desc}>No previous updates.</Text>
            )}
          </View>
        </ScrollView>
      ) : (
        <Text style={{padding: 20, color: colors.error}}>
          {error || 'Complaint not found.'}
        </Text>
      )}
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 17,
    borderRadius: 17,
    marginBottom: 13,
    elevation: 2,
  },
  row: {flexDirection: 'row', gap: 10, alignItems: 'flex-start'},
  title: {fontSize: 19, fontWeight: '800', color: colors.textPrimary, flex: 1},
  desc: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    marginTop: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 15,
  },
  value: {fontSize: 14, color: colors.textPrimary, marginTop: 5},
  images: {flexDirection: 'row', gap: 9, flexWrap: 'wrap', marginTop: 15},
  image: {width: 86, height: 86, borderRadius: 10},
  section: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 14,
  },
  statuses: {flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 17},
  statusButton: {
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  statusText: {fontSize: 12, fontWeight: '700', color: colors.textSecondary},
  statusTextActive: {color: colors.primary},
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 110,
    padding: 12,
    color: colors.textPrimary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 14,
  },
  history: {
    borderLeftWidth: 2,
    borderLeftColor: '#C7D2FE',
    paddingLeft: 12,
    marginBottom: 16,
  },
  historyTitle: {fontSize: 13, fontWeight: '700', color: colors.textPrimary},
  date: {fontSize: 11, color: colors.textTertiary, marginTop: 6},
});
