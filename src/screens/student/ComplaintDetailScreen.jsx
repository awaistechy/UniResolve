import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import StatusBadge from '../../components/StatusBadge';
import {
  listenComplaint,
  listenComplaintUpdates,
} from '../../services/complaintService';
import {colors} from '../../theme';
export default function ComplaintDetailScreen({route}) {
  const {complaintId} = route.params;
  const [item, setItem] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const a = listenComplaint(
      complaintId,
      x => {
        setItem(x);
        setLoading(false);
      },
      () => {
        setError('Could not load this complaint.');
        setLoading(false);
      },
    );
    const b = listenComplaintUpdates(complaintId, setUpdates, () =>
      setError('Could not load update history.'),
    );
    return () => {
      a();
      b();
    };
  }, [complaintId]);
  const date = item?.createdAt?.toDate
    ? item.createdAt.toDate().toLocaleString()
    : 'Date unavailable';
  return (
    <ScreenShell
      title="Complaint details"
      subtitle="Follow the latest progress">
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{margin: 40}} />
      ) : error && !item ? (
        <Text style={{color: colors.error, padding: 20}}>{error}</Text>
      ) : item ? (
        <>
          <View style={s.card}>
            <View style={s.row}>
              <Text style={s.title}>{item.title}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={s.desc}>{item.description}</Text>
            <Text style={s.label}>Department</Text>
            <Text style={s.value}>
              {item.classificationStatus === 'queued'
                ? 'AI is assigning a department…'
                : item.classificationStatus === 'failed'
                  ? 'Waiting for administrator review'
                  : item.finalDepartment || item.department}
            </Text>
            {item.classificationStatus === 'complete' ? (
              <>
                <Text style={s.label}>Department email</Text>
                <Text style={s.value}>
                  {item.emailStatus === 'sent'
                    ? 'Sent'
                    : item.emailStatus === 'failed'
                      ? 'Delivery needs attention'
                      : 'Processing'}
                </Text>
              </>
            ) : null}
            <Text style={s.label}>Submitted</Text>
            <Text style={s.value}>{date}</Text>
            {item.classificationStatus === 'complete' ? (
              <>
                <Text style={s.label}>AI confidence</Text>
                <Text style={s.value}>
                  {Math.round((item.aiConfidence || 0) * 100)}%
                </Text>
              </>
            ) : null}
            {item.imageUrls?.length ? (
              <View style={s.images}>
                {item.imageUrls.map((uri, i) => (
                  <Image key={uri || i} source={{uri}} style={s.image} />
                ))}
              </View>
            ) : null}
          </View>
          {item.adminResponse ? (
            <View style={s.response}>
              <Text style={s.responseTitle}>Response from administration</Text>
              <Text style={s.responseText}>{item.adminResponse}</Text>
            </View>
          ) : null}
          <View style={s.card}>
            <Text style={s.section}>Activity timeline</Text>
            {updates.length ? (
              updates.map((u, i) => (
                <View key={u.id} style={s.timeline}>
                  <View style={s.track}>
                    <View style={s.dot} />
                    {i < updates.length - 1 ? <View style={s.line} /> : null}
                  </View>
                  <View style={{flex: 1, paddingBottom: 18}}>
                    <Text style={s.updateTitle}>
                      {u.newStatus || 'Update'}
                      {u.performedByName ? ` · ${u.performedByName}` : ''}
                    </Text>
                    {u.note ? <Text style={s.updateNote}>{u.note}</Text> : null}
                    <Text style={s.date}>
                      {u.createdAt?.toDate
                        ? u.createdAt.toDate().toLocaleString()
                        : 'Recently'}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={s.desc}>No updates have been recorded yet.</Text>
            )}
          </View>
        </>
      ) : null}
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 18,
    marginBottom: 14,
    elevation: 2,
  },
  row: {gap: 10, alignItems: 'flex-start', justifyContent: 'space-between'},
  title: {fontSize: 20, fontWeight: '800', color: colors.textPrimary, flex: 1},
  desc: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginTop: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    marginTop: 17,
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 5,
  },
  images: {flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 18},
  image: {width: 88, height: 88, borderRadius: 12},
  response: {
    backgroundColor: '#D1FAE5',
    padding: 17,
    borderRadius: 16,
    marginBottom: 14,
  },
  responseTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 7,
  },
  responseText: {fontSize: 14, color: '#065F46', lineHeight: 21},
  section: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 18,
  },
  timeline: {flexDirection: 'row', gap: 12},
  track: {width: 14, alignItems: 'center'},
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
    marginTop: 3,
  },
  line: {width: 2, flex: 1, backgroundColor: '#C7D2FE', marginTop: 4},
  updateTitle: {fontSize: 14, fontWeight: '700', color: colors.textPrimary},
  updateNote: {fontSize: 13, color: colors.textSecondary, marginTop: 4},
  date: {fontSize: 11, color: colors.textTertiary, marginTop: 5},
});
