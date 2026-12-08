import React from 'react';
import { ScrollView, View } from 'react-native';
import ScreenContainer from '../../components/layout/ScreenContainer';
import Header from '../../components/common/Header';
import Tabs from '../../components/common/Tabs';
import AppText from '../../components/common/AppText';
import CreditCard from '../../components/cards/CreditCard';
import useFetch from '../../hooks/useFetch';
import { getCards } from '../../services/cardService';
import { getSummary } from '../../services/insightService';
import { formatCurrency } from '../../utils/format';

export default function WalletScreen({ navigation }) {
  const cards = useFetch(getCards);
  const summary = useFetch(getSummary);
  return (
    <ScreenContainer>
      <Header title="Wallet" onLeft={() => navigation.goBack()} rightIcon="ellipsis-vertical" />
      <Tabs tabs={[{ key: 'cards', label: 'Cards' }]} active="cards" onChange={() => {}} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {(cards.data || []).map((c) => (
          <View key={c._id} style={{ marginBottom: 12 }}><CreditCard card={c} /></View>
        ))}
        <View style={{ alignItems: 'center', marginTop: 16 }}>
          <AppText variant="h2">{formatCurrency(summary.data?.balance)}</AppText>
          <AppText variant="caption">Available Balance</AppText>
        </View>
        {/* TODO: Add card form (components/cards/AddCardForm) */}
      </ScrollView>
    </ScreenContainer>
  );
}
