import React, { useState } from 'react';
import { View, ScrollView, Dimensions } from 'react-native';
import ScreenContainer from '../../components/layout/ScreenContainer';
import Header from '../../components/common/Header';
import Tabs from '../../components/common/Tabs';
import SegmentPills from '../../components/common/SegmentPills';
import AppText from '../../components/common/AppText';
import AreaChart from '../../components/charts/AreaChart';
import useFetch from '../../hooks/useFetch';
import { getSummary, getTrend } from '../../services/insightService';
import { RANGE_OPTIONS, INSIGHT_TABS, TYPE_TABS } from '../../constants';
import { formatCurrency } from '../../utils/format';

export default function InsightScreen({ navigation }) {
  const [tab, setTab] = useState('statistics');
  const [range, setRange] = useState('daily');
  const [type, setType] = useState('income');
  const summary = useFetch(getSummary);
  const trend = useFetch(() => getTrend({ range, type }), [range, type]);
  const w = Dimensions.get('window').width;

  return (
    <ScreenContainer>
      <Header title="Insight" onLeft={() => navigation.goBack()} rightIcon="ellipsis-vertical" />
      <Tabs tabs={INSIGHT_TABS} active={tab} onChange={setTab} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <SegmentPills options={RANGE_OPTIONS} active={range} onChange={setRange} />
        <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <AppText variant="caption" style={{ color: '#F2B93B' }}>Total Expense</AppText>
          <AppText variant="h1">{formatCurrency(summary.data?.expense)}</AppText>
        </View>
        <Tabs tabs={TYPE_TABS} active={type} onChange={setType} />
        <View style={{ marginTop: 16 }}>
          <AreaChart data={trend.data || []} width={w - 32} />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
