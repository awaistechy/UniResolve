import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import {listenAllComplaints} from '../../services/complaintService';
import {DEPARTMENTS, STATUSES, PRIORITIES} from '../../utils/constants';
import {colors} from '../../theme';
export default function AdminComplaintsList({navigation}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [department, setDepartment] = useState('All');
  const [sort, setSort] = useState('date');
  useEffect(
    () =>
      listenAllComplaints(
        d => {
          setItems(d);
          setLoading(false);
        },
        () => setLoading(false),
      ),
    [],
  );
  const filtered = useMemo(
    () =>
      items
        .filter(
          x =>
            (status === 'All' || x.status === status) &&
            (department === 'All' ||
              (x.finalDepartment || x.department) === department) &&
            `${x.title} ${x.studentName} ${x.studentRoll}`
              .toLowerCase()
              .includes(search.toLowerCase()),
        )
        .sort((a, b) =>
          sort === 'priority'
            ? PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority)
            : (b.createdAt?.toMillis?.() || 0) -
              (a.createdAt?.toMillis?.() || 0),
        ),
    [items, status, department, search, sort],
  );
  const pill = (value, active, onPress) => (
    <TouchableOpacity
      key={value}
      onPress={onPress}
      style={[s.pill, active && s.active]}>
      <Text style={[s.pillText, active && s.activeText]}>{value}</Text>
    </TouchableOpacity>
  );
  return (
    <ScreenShell
      title="All complaints"
      subtitle={`${items.length} total complaints`}
      scroll={false}>
      <View style={s.content}>
        <View style={s.search}>
          <Icon name="magnify" size={20} color={colors.textTertiary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search title, student or roll..."
            placeholderTextColor={colors.textTertiary}
            style={{flex: 1, color: colors.textPrimary}}
          />
        </View>
        <Text style={s.label}>STATUS</Text>
        <View style={s.pills}>
          {['All', ...STATUSES].map(v =>
            pill(v, status === v, () => setStatus(v)),
          )}
        </View>
        <Text style={s.label}>DEPARTMENT</Text>
        <View style={s.pills}>
          {['All', ...DEPARTMENTS].map(v =>
            pill(v, department === v, () => setDepartment(v)),
          )}
        </View>
        <View style={s.sortRow}>
          <Text style={s.label}>SORT BY</Text>
          {pill('Newest', sort === 'date', () => setSort('date'))}
          {pill('Priority', sort === 'priority', () => setSort('priority'))}
        </View>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{margin: 30}} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={x => x.id}
            renderItem={({item}) => (
              <ComplaintCard
                complaint={item}
                showStudent
                onPress={() =>
                  navigation.navigate('AdminComplaintDetail', {
                    complaintId: item.id,
                  })
                }
              />
            )}
            contentContainerStyle={{paddingBottom: 24, flexGrow: 1}}
            ListEmptyComponent={
              <EmptyState
                icon="text-box-search-outline"
                title="No matching complaints"
                description="Try changing your filters or search."
              />
            }
          />
        )}
      </View>
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  content: {flex: 1},
  search: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: colors.textTertiary,
    marginBottom: 7,
    marginTop: 3,
  },
  pills: {flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 11},
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  active: {backgroundColor: colors.primary, borderColor: colors.primary},
  pillText: {fontSize: 11, color: colors.textSecondary, fontWeight: '600'},
  activeText: {color: '#fff'},
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
});
