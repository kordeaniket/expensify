import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import GradientBackground from '../common/GradientBackground';

export default function ScreenContainer({ children, style }) {
  return (
    <GradientBackground>
      <SafeAreaView style={[{ flex: 1 }, style]} edges={['top']}>{children}</SafeAreaView>
    </GradientBackground>
  );
}
