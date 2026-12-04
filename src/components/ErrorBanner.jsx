import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
export default function ErrorBanner({message}) {
  if (!message) return null;
  return (
    <View accessibilityRole="alert" style={s.wrap}>
      <Icon name="alert-circle-outline" size={19} color="#B91C1C" />
      <Text style={s.text}>{message}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
  },
  text: {color: '#991B1B', fontSize: 13, flex: 1},
});
