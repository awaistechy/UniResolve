import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import {listenAllComplaints} from '../../services/complaintService';
import {auth, firestore} from '../../services/firebase';
import {DEPARTMENTS} from '../../utils/constants';
import {colors} from '../../theme';
import {publishAdminUpdate} from '../../services/notificationService';
import {Alert, TextInput, TouchableOpacity} from 'react-native';
export default function AdminDashboard({navigation}) {
  const [items, setItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateBody, setUpdateBody] = useState('');
  useEffect(() => {
    const a = listenAllComplaints(
      data => {
        setItems(data);
        setLoading(false);
      },
      () => setLoading(false),
    );
    const b = firestore()
      .collection('users')
      .doc(auth().currentUser.uid)
      .onSnapshot(d => setProfile(d.data() || null));
    return () => {
      a();
      b();
    };
  }, []);
  const counts = useMemo(
    () => ({
      Total: items.length,
      Pending: items.filter(x => x.status === 'Pending').length,
      'In Progress': items.filter(x => x.status === 'In Progress').length,
      Resolved: items.filter(x => x.status === 'Resolved').length,
      Rejected: items.filter(x => x.status === 'Rejected').length,
    }),
    [items],
  );
  const max = Math.max(
    1,
    ...DEPARTMENTS.map(
      d => items.filter(x => (x.finalDepartment || x.department) === d).length,
    ),
  );
  return (
    <ScrollView style={s.root}>
      <LinearGradient colors={colors.gradient} style={s.header}>
        <Text style={s.greet}>Administration</Text>
        <Text style={s.name}>Hello, {profile?.name || 'Admin'} 👋</Text>
        <Text style={s.sub}>Here’s your complaint overview.</Text>
      </LinearGradient>
      <View style={s.content}>
        <View style={s.stats}>
          {Object.entries(counts).map(([label, value]) => (
            <View key={label} style={s.stat}>
              <Text style={s.number}>{value}</Text>
              <Text style={s.label}>{label}</Text>
            </View>
          ))}
        </View>
        <View style={s.card}>
          <Text style={s.section}>Send student update</Text>
          <TextInput style={s.input} placeholder="Update title" value={updateTitle} onChangeText={setUpdateTitle}/>
          <TextInput style={[s.input, {height: 76}]} multiline placeholder="What should students know?" value={updateBody} onChangeText={setUpdateBody}/>
          <TouchableOpacity style={s.send} onPress={async () => { if (!updateTitle.trim() || !updateBody.trim()) return Alert.alert('Missing details', 'Enter a title and message.'); try { await publishAdminUpdate({title:updateTitle, body:updateBody}); setUpdateTitle(''); setUpdateBody(''); Alert.alert('Sent', 'The update was added to student notifications.'); } catch { Alert.alert('Could not send update', 'Please try again.'); } }}><Text style={{color:'#fff',fontWeight:'700'}}>Send update</Text></TouchableOpacity>
        </View>
        <View style={s.card}>
          <Text style={s.section}>Complaints by department</Text>
          {DEPARTMENTS.map(d => {
            const count = items.filter(
              x => (x.finalDepartment || x.department) === d,
            ).length;
            return (
              <View key={d} style={s.barRow}>
                <Text style={s.barLabel}>{d}</Text>
                <View style={s.barBg}>
                  <View style={[s.bar, {width: `${(count / max) * 100}%`}]} />
                </View>
                <Text style={s.count}>{count}</Text>
              </View>
            );
          })}
        </View>
        <View style={s.row}>
          <Text style={s.section}>Recent complaints</Text>
          <Text style={s.see} onPress={() => navigation.navigate('Complaints')}>
            View all
          </Text>
        </View>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{margin: 25}} />
        ) : items.length ? (
          items
            .slice(0, 4)
            .map(item => (
              <ComplaintCard
                key={item.id}
                complaint={item}
                showStudent
                onPress={() =>
                  navigation.navigate('AdminComplaintDetail', {
                    complaintId: item.id,
                  })
                }
              />
            ))
        ) : (
          <EmptyState
            title="No complaints yet"
            description="New student complaints will appear here."
          />
        )}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.background},
  header: {
    padding: 24,
    paddingTop: 30,
    paddingBottom: 65,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  greet: {color: '#E0E7FF', fontSize: 14},
  name: {color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 5},
  sub: {color: '#E0E7FF', fontSize: 13, marginTop: 6},
  content: {marginTop: -38, paddingHorizontal: 17, paddingBottom: 30},
  stats: {flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 17},
  stat: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    elevation: 2,
  },
  number: {fontSize: 24, fontWeight: '800', color: colors.primary},
  label: {fontSize: 12, color: colors.textSecondary, marginTop: 4},
  card: {
    backgroundColor: '#fff',
    borderRadius: 17,
    padding: 17,
    marginBottom: 20,
    elevation: 2,
  },
  section: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 15,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 12,
  },
  barLabel: {width: 82, fontSize: 11, color: colors.textSecondary},
  barBg: {
    flex: 1,
    height: 9,
    backgroundColor: '#EEF2FF',
    borderRadius: 99,
    overflow: 'hidden',
  },
  bar: {height: 9, backgroundColor: colors.primary, borderRadius: 99},
  count: {
    width: 20,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  see: {color: colors.primary, fontWeight: '700', marginBottom: 15},
  input:{borderWidth:1,borderColor:colors.border,borderRadius:10,padding:11,marginBottom:10,color:colors.textPrimary},
  send:{backgroundColor:colors.primary,padding:13,borderRadius:10,alignItems:'center'},
});
