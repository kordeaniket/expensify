import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, Dropdown } from '../common';
import { useThemeMode } from '../../context/ThemeContext';

const GOAL_TYPES = [
  { label: 'Weight Loss', value: 'Weight Loss' },
  { label: 'Maintain', value: 'Maintain' },
  { label: 'Muscle Gain', value: 'Muscle Gain' },
  { label: 'Healthy Living', value: 'Healthy Living' },
];

export default function DietGoalsModal({ visible, goals, onSave, onClose, saving }) {
  const { colors: palette } = useThemeMode();
  const [goalType, setGoalType] = useState('Healthy Living');
  const [targetCalories, setTargetCalories] = useState('2000');
  const [targetProtein, setTargetProtein] = useState('80');
  const [targetCarbs, setTargetCarbs] = useState('220');
  const [targetFats, setTargetFats] = useState('60');
  const [targetWaterGlasses, setTargetWaterGlasses] = useState('8');
  const [currentWeight, setCurrentWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');

  useEffect(() => {
    if (!visible || !goals) return;
    setGoalType(goals.goalType || 'Healthy Living');
    setTargetCalories(String(goals.targetCalories ?? 2000));
    setTargetProtein(String(goals.targetProtein ?? 80));
    setTargetCarbs(String(goals.targetCarbs ?? 220));
    setTargetFats(String(goals.targetFats ?? 60));
    setTargetWaterGlasses(String(goals.targetWaterGlasses ?? 8));
    setCurrentWeight(goals.currentWeight ? String(goals.currentWeight) : '');
    setTargetWeight(goals.targetWeight ? String(goals.targetWeight) : '');
  }, [visible, goals]);

  const handleSubmit = () => {
    onSave({
      goalType,
      targetCalories: Number(targetCalories) || 2000,
      targetProtein: Number(targetProtein) || 80,
      targetCarbs: Number(targetCarbs) || 220,
      targetFats: Number(targetFats) || 60,
      targetWaterGlasses: Math.max(1, Number(targetWaterGlasses) || 8),
      currentWeight: Number(currentWeight) || 0,
      targetWeight: Number(targetWeight) || 0,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <AppText variant="h2">My Diet Goals</AppText>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Dropdown
              label="Primary Goal"
              value={goalType}
              options={GOAL_TYPES}
              onChange={setGoalType}
            />

            <View style={styles.row2}>
              <Input
                label="Daily Calories (kcal)"
                value={targetCalories}
                onChangeText={setTargetCalories}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Water (Glasses)"
                value={targetWaterGlasses}
                onChangeText={setTargetWaterGlasses}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.row3}>
              <Input
                label="Protein (g)"
                value={targetProtein}
                onChangeText={setTargetProtein}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Carbs (g)"
                value={targetCarbs}
                onChangeText={setTargetCarbs}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Fats (g)"
                value={targetFats}
                onChangeText={setTargetFats}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.row2}>
              <Input
                label="Current Weight (kg)"
                value={currentWeight}
                onChangeText={setCurrentWeight}
                keyboardType="numeric"
                placeholder="Optional"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Target Weight (kg)"
                value={targetWeight}
                onChangeText={setTargetWeight}
                keyboardType="numeric"
                placeholder="Optional"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title="Save Goals"
                onPress={handleSubmit}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
  row3: {
    flexDirection: 'row',
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    marginBottom: 12,
  },
});
