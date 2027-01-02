import React, { useRef } from 'react';
import { Pressable, Animated } from 'react-native';

export default function ScalePressable({
  children,
  onPress,
  disabled = false,
  scaleTo = 0.96,
  style,
  contentStyle,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (val) => {
    Animated.spring(scale, {
      toValue: val,
      friction: 7,
      tension: 140,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
      style={style}
    >
      <Animated.View style={[{ transform: [{ scale }] }, contentStyle]}>{children}</Animated.View>
    </Pressable>
  );
}
