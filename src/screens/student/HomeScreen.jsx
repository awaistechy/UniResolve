import React, {useEffect, useState, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {auth, firestore} from '../../services/firebase';
import {listenMyComplaints} from '../../services/complaintService';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import {colors} from '../../theme';
export default function HomeScreen({navigation}) {
  const user = auth().currentUser;
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const unsub = firestore()
      .collection('users')
      .doc(user.uid)
      .onSnapshot(
        d => setProfile(d.exists ? d.data() : null),
        e => setError('Could not load profile.'),
      );
    return unsub;
  }, [user.uid]);
  useEffect(
    () =>
      listenMyComplaints(
        user.uid,
        data => {
          setItems(data);
          setLoading(false);
        },
        () => {
          setError('Could not load complaints.');
          setLoading(false);
        },
      ),
    [user.uid],
  );
  const stats = useMemo(
    () => ({
      pending: items.filter(x => x.status === 'Pending').length,
      inProgress: items.filter(x => x.status === 'In Progress').length,
      resolved: items.filter(x => x.status === 'Resolved').length,
      rejected: items.filter(x => x.status === 'Rejected').length,
    }),
    [items],
  );
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return (
    <ScrollView
      style={s.root}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={() => {}} />
      }>
      <LinearGradient colors={colors.gradient} style={s.header}>
        <View style={s.headrow}>
          <View style={{flex: 1}}>
            <Text style={s.hello}>{greeting},</Text>
            <Text style={s.name}>
              {profile?.name?.split(' ')[0] || 'Student'} 👋
            </Text>
            <Text style={s.sub}>Let’s make your campus better.</Text>
          </View>
          <View style={s.avatar}>
            <Icon name="account" size={28} color="#fff" />
          </View>
        </View>
      </LinearGradient>
      <View style={s.content}>
        <View style={s.stats}>
          {[
            {
              label: 'Pending',
              value: stats.pending,
              color: colors.warning,
              icon: 'clock-outline',
            },
            {
              label: 'In Progress',
              value: stats.inProgress,
              color: colors.info,
              icon: 'progress-clock',
            },
            {
              label: 'Resolved',
              value: stats.resolved,
              color: colors.success,
              icon: 'check-circle-outline',
            },
            {
              label: 'Rejected',
              value: stats.rejected,
              color: colors.error,
              icon: 'close-circle-outline',
            },
          ].map(x => (
            <View key={x.label} style={s.stat}>
              <View style={[s.statIcon, {backgroundColor: x.color + '20'}]}>
                <Icon name={x.icon} size={19} color={x.color} />
              </View>
              <Text style={s.number}>{x.value}</Text>
              <Text style={s.statLabel}>{x.label}</Text>
            </View>
          ))}
        </View>
        <Text style={s.section}>Quick actions</Text>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Submit')}>
          <LinearGradient colors={colors.gradient} style={s.action}>
            <View style={s.actionIcon}>
              <Icon name="plus-circle-outline" size={30} color="#fff" />
            </View>
            <View style={{flex: 1}}>
              <Text style={s.actionTitle}>Submit a complaint</Text>
              <Text style={s.actionSub}>Tell us what needs attention</Text>
            </View>
            <Icon name="arrow-right" size={22} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity
          style={s.track}
          onPress={() => navigation.navigate('Complaints')}>
          <Icon
            name="clipboard-text-clock-outline"
            size={23}
            color={colors.primary}
          />
          <Text style={s.trackText}>Track my complaints</Text>
          <Icon name="chevron-right" size={22} color={colors.textTertiary} />
        </TouchableOpacity>
        <View style={s.sectionRow}>
          <Text style={s.section}>Recent complaints</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Complaints')}>
            <Text style={s.see}>See all</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{margin: 25}} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="file-document-plus-outline"
            title="No complaints yet"
            description="Submit an issue and follow its progress here."
            actionTitle="Submit complaint"
            onAction={() => navigation.navigate('Submit')}
          />
        ) : (
          items
            .slice(0, 3)
            .map(item => (
              <ComplaintCard
                key={item.id}
                complaint={item}
                onPress={() =>
                  navigation.navigate('Complaints', {
                    screen: 'ComplaintDetail',
                    params: {complaintId: item.id},
                  })
                }
              />
            ))
        )}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.background},
  header: {
    padding: 24,
    paddingTop: 32,
    paddingBottom: 68,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headrow: {flexDirection: 'row', alignItems: 'center'},
  hello: {fontSize: 15, color: '#E0E7FF'},
  name: {fontSize: 28, fontWeight: '800', color: '#fff', marginTop: 3},
  sub: {fontSize: 13, color: '#E0E7FF', marginTop: 7},
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {marginTop: -42, paddingHorizontal: 18, paddingBottom: 30},
  stats: {flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 25},
  stat: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 13,
    elevation: 3,
  },
  statIcon: {
    width: 35,
    height: 35,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 8,
  },
  statLabel: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  section: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 13,
    marginTop: 4,
  },
  action: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  actionIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF25',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: {fontSize: 15, fontWeight: '800', color: '#fff'},
  actionSub: {fontSize: 12, color: '#E0E7FF', marginTop: 4},
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    backgroundColor: '#fff',
    marginBottom: 25,
  },
  trackText: {flex: 1, color: colors.textPrimary, fontWeight: '700'},
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  see: {color: colors.primary, fontWeight: '700', marginBottom: 13},
});
