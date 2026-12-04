import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import GradientButton from './GradientButton';
import {colors} from '../theme';
export default function EmptyState({
  icon = 'text-box-search-outline',
  title = 'Nothing here yet',
  description = 'Your items will appear here when available.',
  actionTitle,
  onAction,
}) {
  return (
    <View style={s.wrap}>
      <View style={s.circle}>
        <Icon name={icon} size={42} color={colors.primary} />
      </View>
      <Text style={s.title}>{title}</Text>
      <Text style={s.desc}>{description}</Text>
      {actionTitle ? (
        <View style={{width: '80%', marginTop: 18}}>
          <GradientButton title={actionTitle} onPress={onAction} icon="plus" />
        </View>
      ) : null}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    minHeight: 280,
  },
  circle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  desc: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 280,
  },
});
