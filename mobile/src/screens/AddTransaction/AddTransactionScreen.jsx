import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import ScreenContainer from '../../components/layout/ScreenContainer';
import Header from '../../components/common/Header';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Tabs from '../../components/common/Tabs';
import { addTransaction } from '../../services/transactionService';
import { TYPE_TABS } from '../../constants';

export default function AddTransactionScreen({ navigation }) {
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');

  const save = async () => {
    try {
      await addTransaction({ title, amount: Number(amount), type, category: category || 'General' });
      navigation.goBack();
    } catch (e) { Alert.alert('Error', e.response?.data?.message || e.message); }
  };

  return (
    <ScreenContainer>
      <Header title="Add transaction" leftIcon="close" onLeft={() => navigation.goBack()} />
      <View style={{ padding: 16 }}>
        <Tabs tabs={TYPE_TABS} active={type} onChange={setType} />
        <View style={{ height: 16 }} />
        <Input placeholder="Title" value={title} onChangeText={setTitle} />
        <Input placeholder="Amount" keyboardType="numeric" value={amount} onChangeText={setAmount} />
        <Input placeholder="Category" value={category} onChangeText={setCategory} />
        <Button title="Save" onPress={save} />
      </View>
    </ScreenContainer>
  );
}
