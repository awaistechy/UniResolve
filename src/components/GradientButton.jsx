import React from 'react';
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
export default function GradientButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
  variant = 'primary',
}) {
  const content = (
    <>
      <TouchableOpacity
        activeOpacity={0.85}
        disabled={disabled || loading}
        onPress={onPress}
        style={[s.button, style]}>
        {variant === 'primary' ? (
          <LinearGradient colors={['#4F46E5', '#7C3AED']} style={s.fill}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                {icon ? <Icon name={icon} size={20} color="#fff" /> : null}
                <Text style={s.text}>{title}</Text>
              </>
            )}
          </LinearGradient>
        ) : (
          <>
            {icon ? <Icon name={icon} size={20} color="#4F46E5" /> : null}
            <Text style={[s.text, {color: '#4F46E5'}]}>{title}</Text>
          </>
        )}
      </TouchableOpacity>
    </>
  );
  return content;
}
const s = StyleSheet.create({
  button: {minHeight: 54, borderRadius: 14, overflow: 'hidden', width: '100%'},
  fill: {
    minHeight: 54,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  text: {fontSize: 15, fontWeight: '700', color: '#fff'},
});
