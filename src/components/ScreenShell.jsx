import React from 'react';
import {View, Text, StyleSheet, ScrollView, StatusBar} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors} from '../theme';
export default function ScreenShell({
  title,
  subtitle,
  children,
  scroll = true,
  header = true,
  left,
  right,
}) {
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.primaryDark}
      />
      {header ? (
        <LinearGradient colors={colors.gradient} style={s.header}>
          <View style={s.headrow}>
            {left}
            <View style={{flex: 1}}>
              <Text style={s.title}>{title}</Text>
              {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
            </View>
            {right}
          </View>
        </LinearGradient>
      ) : null}
      <Body
        style={s.body}
        contentContainerStyle={scroll ? s.content : undefined}
        keyboardShouldPersistTaps="handled">
        {children}
      </Body>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.background},
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 58,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headrow: {flexDirection: 'row', alignItems: 'center'},
  title: {fontSize: 26, fontWeight: '800', color: '#fff'},
  subtitle: {fontSize: 14, color: '#E0E7FF', marginTop: 5},
  body: {flex: 1, marginTop: -38},
  content: {paddingHorizontal: 20, paddingBottom: 28},
});
