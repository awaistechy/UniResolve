import React, {useState} from 'react';
import {View, Text, TextInput, StyleSheet, Pressable} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {colors} from '../theme';
export default function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  multiline,
  keyboardType,
  autoCorrect,
  autoCapitalize = 'none',
  icon,
  error,
  editable = true,
  inputRef,
  returnKeyType = 'done',
  onSubmitEditing,
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={s.wrap}>
      <Text style={s.label}>{label}</Text>
      <View
        style={[
          s.box,
          focused && s.focus,
          error && s.invalid,
          multiline && s.multi,
        ]}>
        {icon ? (
          <Icon
            name={icon}
            size={20}
            color={focused ? colors.primary : colors.textTertiary}
          />
        ) : null}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          secureTextEntry={secureTextEntry && !visible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          multiline={multiline}
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          blurOnSubmit={returnKeyType !== 'next'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[s.input, multiline && s.textarea]}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
        {secureTextEntry ? (
          <Pressable onPress={() => setVisible(!visible)}>
            <Icon
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: {marginBottom: 16},
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  box: {
    height: 54,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  focus: {borderColor: colors.primary},
  invalid: {borderColor: colors.error},
  multi: {height: 142, alignItems: 'flex-start', paddingTop: 12},
  input: {flex: 1, color: colors.textPrimary, fontSize: 15, paddingVertical: 0},
  textarea: {minHeight: 112},
  error: {color: colors.error, fontSize: 12, marginTop: 5},
});
