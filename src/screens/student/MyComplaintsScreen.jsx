import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import {auth} from '../../services/firebase';
import {listenMyComplaints} from '../../services/complaintService';
import {colors} from '../../theme';
const FILTERS = ['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'];
export default function MyComplaintsScreen({navigation}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  useEffect(
    () =>
      listenMyComplaints(
        auth().currentUser.uid,
        data => {
          setItems(data);
          setLoading(false);
          setError('');
        },
        () => {
          setError('Could not load complaints. Check your connection.');
          setLoading(false);
        },
      ),
    [],
  );
  const filtered = useMemo(
    () =>
      items.filter(
        x =>
          (filter === 'All' || x.status === filter) &&
          `${x.title} ${x.department}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [items, filter, search],
  );
  return (
    <ScreenShell
      title="My complaints"
      subtitle={`${items.length} complaint${
        items.length === 1 ? '' : 's'
      } submitted`}
      scroll={false}>
      <View style={s.content}>
        <View style={s.search}>
          <Icon name="magnify" size={21} color={colors.textTertiary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search complaints..."
            placeholderTextColor={colors.textTertiary}
            style={s.searchInput}
          />
        </View>
        <View style={s.filters}>
          {FILTERS.map(f => (
            <Text
              key={f}
              onPress={() => setFilter(f)}
              style={[s.pill, filter === f && s.active]}>
              {f}
            </Text>
          ))}
        </View>
        {error ? <Text style={s.error}>{error}</Text> : null}
        <FlatList
          data={filtered}
          keyExtractor={x => x.id}
          renderItem={({item}) => (
            <ComplaintCard
              complaint={item}
              onPress={() =>
                navigation.navigate('ComplaintDetail', {complaintId: item.id})
              }
            />
          )}
          contentContainerStyle={
            filtered.length ? {paddingBottom: 24, flexGrow: 1} : {flexGrow: 1}
          }
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() => setLoading(true)}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            !loading ? (
              <EmptyState
                icon="file-document-search-outline"
                title="No complaints found"
                description={
                  search || filter !== 'All'
                    ? 'Try changing your search or filter.'
                    : 'Submit your first complaint and track it here.'
                }
                actionTitle="Submit complaint"
                onAction={() => navigation.navigate('SubmitComplaint')}
              />
            ) : null
          }
        />
      </View>
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  content: {flex: 1, backgroundColor: colors.background},
  search: {
    height: 50,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 9,
    marginBottom: 14,
  },
  searchInput: {flex: 1, color: colors.textPrimary},
  filters: {flexDirection: 'row', gap: 7, marginBottom: 16, flexWrap: 'wrap'},
  pill: {
    overflow: 'hidden',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  active: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    color: '#fff',
  },
  error: {color: colors.error, marginBottom: 10},
});
