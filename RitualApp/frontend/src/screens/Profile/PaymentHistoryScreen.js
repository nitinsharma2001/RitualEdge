import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { paymentAPI } from '../../services/api';
import { formatPrice, formatDate, getStatusColor } from '../../utils/helpers';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';

export default function PaymentHistoryScreen() {
  const navigation = useNavigation();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPayments = async (p = 1) => {
    try {
      const res = await paymentAPI.getMine({ page: p, limit: 15 });
      const data = res?.payments || res?.data || (Array.isArray(res) ? res : []);
      if (p === 1) setPayments(data);
      else setPayments((prev) => [...prev, ...data]);
      setHasMore(data.length >= 15);
    } catch { setPayments([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchPayments(); }, []);

  const loadMore = () => {
    if (!hasMore) return;
    const next = page + 1;
    setPage(next);
    fetchPayments(next);
  };

  const statusIcon = { completed: 'checkmark-circle', pending: 'hourglass', processing: 'sync', failed: 'close-circle', refunded: 'arrow-undo' };

  const renderItem = ({ item }) => {
    const sc = getStatusColor(item.status);
    return (
      <View style={styles.card}>
        <View style={[styles.iconCircle, { backgroundColor: sc + '20' }]}>
          <Ionicons name={statusIcon[item.status] || 'card'} size={22} color={sc} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.txnId}>{item.transactionId || 'TXN'}</Text>
          <Text style={styles.method}>{(item.method || 'UPI').toUpperCase()} • {formatDate(item.createdAt)}</Text>
          {item.booking?.eventType && <Text style={styles.eventType}>{item.booking.eventType}</Text>}
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.amount}>{formatPrice(item.amount)}</Text>
          <Text style={[styles.status, { color: sc }]}>{(item.status || '').toUpperCase()}</Text>
        </View>
      </View>
    );
  };

  if (loading) return <LoadingScreen message="Loading payments..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment History</Text>
        <View style={{ width: 40 }} />
      </View>
      <FlatList
        data={payments}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={<EmptyState icon="card-outline" title="No Payments" message="Your payment history will appear here." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingTop: 50, paddingBottom: spacing.md, backgroundColor: colors.surface, ...shadows.sm },
  backBtn: { padding: spacing.xs },
  headerTitle: { ...typography.h3, color: colors.text },
  list: { padding: spacing.md, paddingBottom: spacing.xxl },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.sm, ...shadows.sm },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  cardContent: { flex: 1 },
  txnId: { ...typography.label, color: colors.text },
  method: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  eventType: { ...typography.caption, color: colors.primary, marginTop: 2 },
  cardRight: { alignItems: 'flex-end' },
  amount: { ...typography.h4, color: colors.text },
  status: { ...typography.caption, fontWeight: '600', marginTop: 2 },
});
