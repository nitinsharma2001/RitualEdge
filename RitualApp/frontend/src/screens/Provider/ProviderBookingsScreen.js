import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bookingAPI } from '../../services/api';
import { formatPrice, formatDate, getStatusColor, getEventLabel } from '../../utils/helpers';
import { spacing, borderRadius, shadows, typography } from '../../theme';

const TINT = '#0D9488';
const TABS = ['all', 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

export default function ProviderBookingsScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {};
      const res = await bookingAPI.getProviderBookings(params);
      const data = res?.data || res?.bookings || (Array.isArray(res) ? res : []);
      setBookings(data);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
  }, [fetchBookings]);

  const handleStatusUpdate = (bookingId, newStatus) => {
    const label = newStatus.replace('_', ' ');
    Alert.alert('Update Status', `Mark this booking as "${label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          try {
            await bookingAPI.updateStatus(bookingId, { status: newStatus });
            setBookings((prev) =>
              prev.map((b) => (b._id === bookingId ? { ...b, status: newStatus } : b))
            );
          } catch (err) {
            Alert.alert('Error', err?.message || 'Failed to update status');
          }
        },
      },
    ]);
  };

  const getNextStatus = (current) => {
    const flow = { pending: 'confirmed', confirmed: 'in_progress', in_progress: 'completed' };
    return flow[current] || null;
  };

  const renderItem = ({ item }) => {
    const next = getNextStatus(item.status);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('BookingDetail', { bookingId: item._id })}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.bookingId}>{item.bookingId || `#${item._id?.slice(-6)}`}</Text>
            <Text style={styles.eventType}>{getEventLabel(item.eventType)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {(item.status || '').replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.cardDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={16} color="#6B7280" />
            <Text style={styles.detailText}>{item.customer?.name || 'Customer'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
            <Text style={styles.detailText}>{formatDate(item.eventDate)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color="#6B7280" />
            <Text style={styles.detailText}>{item.venue?.city || item.venue?.address || 'TBD'}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.amount}>{formatPrice(item.totalAmount)}</Text>
          {next && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleStatusUpdate(item._id, next)}
            >
              <Text style={styles.actionBtnText}>
                {next === 'confirmed' ? 'Accept' : next === 'in_progress' ? 'Start' : 'Complete'}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          )}
          {item.status === 'pending' && (
            <TouchableOpacity
              style={styles.rejectBtn}
              onPress={() => handleStatusUpdate(item._id, 'cancelled')}
            >
              <Text style={styles.rejectBtnText}>Decline</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bookings</Text>
        <Text style={styles.headerCount}>{bookings.length} total</Text>
      </View>

      <View style={styles.tabBarWrap}>
        <FlatList
          data={TABS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(t) => t}
          contentContainerStyle={styles.tabBar}
          renderItem={({ item: tab }) => (
            <TouchableOpacity
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'all' ? 'All' : tab.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={TINT} />}
        ListEmptyComponent={
          !loading && (
            <View style={styles.empty}>
              <Ionicons name="document-text-outline" size={64} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No Bookings</Text>
              <Text style={styles.emptyText}>You don't have any bookings in this category yet.</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDFA' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    backgroundColor: TINT, paddingTop: 55, paddingBottom: 18, paddingHorizontal: spacing.lg,
  },
  headerTitle: { ...typography.h2, color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  headerCount: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },
  tabBarWrap: { backgroundColor: '#FFFFFF', ...shadows.sm },
  tabBar: { paddingHorizontal: spacing.md, paddingVertical: 10, gap: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6' },
  tabActive: { backgroundColor: TINT },
  tabText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  tabTextActive: { color: '#FFFFFF' },
  list: { padding: spacing.lg, paddingBottom: 30 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.md,
    marginBottom: 14, ...shadows.md,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  bookingId: { ...typography.body, fontWeight: '700', color: '#1A1A2E', fontSize: 15 },
  eventType: { ...typography.caption, color: '#6B7280', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardDetails: { gap: 6, marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { ...typography.body, color: '#6B7280', fontSize: 13 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amount: { ...typography.h4, fontWeight: '700', color: '#1A1A2E' },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: TINT, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8,
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  rejectBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1.5, borderColor: '#EF4444' },
  rejectBtnText: { color: '#EF4444', fontWeight: '700', fontSize: 13 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { ...typography.h3, color: '#1A1A2E', marginTop: 16 },
  emptyText: { ...typography.body, color: '#9CA3AF', marginTop: 8, textAlign: 'center' },
});
