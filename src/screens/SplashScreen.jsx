import React, {useEffect, useRef} from 'react';
import {View, Animated, StyleSheet, StatusBar} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Logo from '../components/Logo';
export default function SplashScreen() {
  const scale = useRef(new Animated.Value(0.65)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {toValue: 1, useNativeDriver: true, friction: 5}),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scale, opacity]);
  return (
    <LinearGradient colors={['#4F46E5', '#7C3AED']} style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />
      <Animated.View style={{transform: [{scale}], opacity}}>
        <View style={s.logo}>
          <Logo light />
        </View>
      </Animated.View>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  root: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  logo: {padding: 20},
});
