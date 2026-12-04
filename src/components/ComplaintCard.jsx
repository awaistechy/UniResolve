import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import StatusBadge from './StatusBadge';
import {colors} from '../theme';
export default function ComplaintCard({
  complaint,
  onPress,
  showStudent = false,
}) {
  const departmentLabel =
    complaint.classificationStatus === 'queued'
      ? 'AI routing…'
      : complaint.classificationStatus === 'failed'
        ? 'Needs review'
        : complaint.finalDepartment || complaint.department;
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={s.card}>
      <View style={s.top}>
        <View style={s.icon}>
          <Icon name="file-document-outline" size={21} color={colors.primary} />
        </View>
        <View style={{flex: 1}}>
          <Text style={s.title} numberOfLines={1}>
            {complaint.title}
          </Text>
          <Text style={s.meta}>
            {departmentLabel} ·{' '}
            {complaint.createdAt?.toDate
              ? complaint.createdAt.toDate().toLocaleDateString()
              : 'Recently submitted'}
          </Text>
        </View>
        <Icon name="chevron-right" size={22} color={colors.textTertiary} />
      </View>
      {showStudent ? (
        <Text style={s.student}>
          {complaint.studentName} · {complaint.studentRoll}
        </Text>
      ) : null}
      <View style={s.bottom}>
        <StatusBadge status={complaint.status} />
        <Text style={s.priority}>
          {complaint.priority || 'Medium'} priority
        </Text>
      </View>
    </TouchableOpacity>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F1F5',
    elevation: 2,
    shadowColor: '#111827',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 3},
  },
  top: {flexDirection: 'row', alignItems: 'center', gap: 11},
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {fontSize: 15, fontWeight: '700', color: colors.textPrimary},
  meta: {fontSize: 12, color: colors.textSecondary, marginTop: 5},
  bottom: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priority: {fontSize: 12, color: colors.textSecondary},
  student: {fontSize: 13, color: colors.textSecondary, marginTop: 12},
});
