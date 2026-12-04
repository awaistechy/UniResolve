import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
export default function Logo({size = 76, showTitle = true, light = false}) {
  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        style={[
          styles.mark,
          {width: size, height: size, borderRadius: size * 0.28},
        ]}>
        <Icon name="message-text-outline" size={size * 0.52} color="#fff" />
        <View style={styles.check}>
          <Icon name="check" size={size * 0.22} color="#4F46E5" />
        </View>
      </LinearGradient>
      {showTitle && (
        <Text style={[styles.title, {color: light ? '#fff' : '#111827'}]}>
          Uni Resolve
        </Text>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: {alignItems: 'center', gap: 10},
  mark: {alignItems: 'center', justifyContent: 'center'},
  check: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 1,
  },
  title: {fontSize: 24, fontWeight: '800', letterSpacing: -0.4},
});
