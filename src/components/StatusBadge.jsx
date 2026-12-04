import React from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {colors} from '../theme';
export default function StatusBadge({status}) {
  const c =
    status === 'Resolved'
      ? colors.success
      : status === 'In Progress'
      ? colors.info
      : status === 'Rejected'
      ? colors.error
      : colors.warning;
  return (
    <View style={[s.badge, {backgroundColor: c + '20'}]}>
      <View style={[s.dot, {backgroundColor: c}]} />
      <Text style={[s.text, {color: c}]}>{status || 'Pending'}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {width: 6, height: 6, borderRadius: 3},
  text: {fontSize: 12, fontWeight: '700'},
});
