import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import ScreenContainer from '../../components/layout/ScreenContainer';
import Header from '../../components/common/Header';
import AppText from '../../components/common/AppText';
import FAB from '../../components/common/FAB';
import RingStat from '../../components/charts/RingStat';
import TransactionItem from '../../components/transactions/TransactionItem';
import useFetch from '../../hooks/useFetch';
import { getSummary, getCategories } from '../../services/insightService';
import { getTransactions } from '../../services/transactionService';
import { formatCurrency } from '../../utils/format';
import { colors } from '../../theme';

const ringColors = [colors.accentPurple, colors.accentTeal, colors.accentOrange];

export default function WelcomeScreen({ navigation }) {
  const summary = useFetch(getSummary);
  const cats = useFetch(getCategories);
  const txns = useFetch(() => getTransactions({ limit: 20 }));

  const header = (
    <View>
      <Header
        title="Welcome"
        leftIcon="menu"
        onLeft={() => navigation.navigate('More')}
        rightIcon="person-circle-outline"
        onRight={() => navigation.navigate('Profile')}
      />
      <View style={{ alignItems: 'center', marginVertical: 12 }}>
        <AppText variant="caption" style={{ color: colors.primary }}>Available Balance</AppText>
        <AppText variant="h1">{formatCurrency(summary.data?.balance)}</AppText>
      </View>
      <View style={styles.rings}>
        {(cats.data || []).slice(0, 3).map((c, i) => (
          <RingStat key={c.category} percent={c.percent} color={ringColors[i]} />
        ))}
      </View>
      <AppText style={{ margin: 16 }}>My transactions</AppText>
    </View>
  );

  return (
    <ScreenContainer>
      <FlatList
        data={txns.data || []}
        keyExtractor={(i) => i._id}
        renderItem={({ item, index }) => <TransactionItem item={item} index={index} />}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        refreshing={txns.loading}
        onRefresh={() => { txns.reload(); summary.reload(); cats.reload(); }}
        initialNumToRender={8}
        windowSize={7}
        removeClippedSubviews
      />
      <FAB onPress={() => navigation.navigate('AddTransaction')} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ rings: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 8 } });
