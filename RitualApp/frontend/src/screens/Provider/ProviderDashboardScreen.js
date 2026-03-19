import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { bookingAPI, serviceAPI, notificationAPI } from '../../services/api';
import { formatPrice, formatDate, getStatusColor } from '../../utils/helpers';
import { spacing, borderRadius, shadows, typography } from '../../theme';

const { width } = Dimensions.get('window');
const TINT = '#0D9488';
const TINT_LIGHT = '#CCFBF1';
const TINT_BG = '#F0FDFA';

export default function ProviderDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [bookingsRes, servicesRes, notifRes] = await Promise.all([
        bookingAPI.getProviderBookings({ limit: 5 }).catch(() => ({ data: [] })),
        serviceAPI.getMine().catch(() => ({ data: [] })),
        notificationAPI.getAll({ unreadOnly: true }).catch(() => ({ data: [] })),
      ]);
      const b = bookingsRes?.data || bookingsRes?.bookings || [];
      setBookings(Array.isArray(b) ? b : []);
      const s = servicesRes?.data || servicesRes?.services || [];
      setServices(Array.isArray(s) ? s : []);
      const n = notifRes?.data || notifRes?.notifications || [];
      setUnreadCount(Array.isArray(n) ? n.length : 0);
    } catch {}
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  const pp = user?.providerProfile || {};
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const activeBookings = bookings.filter((b) => ['confirmed', 'in_progress'].includes(b.status)).length;

  const STATS = [
    { label: 'Total Earnings', value: formatPrice(pp.totalEarnings || 0), icon: 'wallet', color: TINT },
    { label: 'Rating', value: (pp.rating || 0).toFixed(1), icon: 'star', color: '#F59E0B' },
    { label: 'Services', value: services.length, icon: 'briefcase', color: '#6366F1' },
    { label: 'Reviews', value: pp.reviewCount || 0, icon: 'chatbubbles', color: '#EC4899' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{pp.businessName || user?.name}</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={24} color="#FFFFFF" />
          {unreadCount > 0 && <View style={styles.badge} />}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={TINT} />}
        showsVerticalScrollIndicator={false}
      >
        {pp.status === 'pending' && (
          <View style={styles.pendingBanner}>
            <Ionicons name="time-outline" size={20} color="#92400E" />
            <Text style={styles.pendingText}>Your account is under review. Some features may be limited.</Text>
          </View>
        )}

        <View style={styles.statsGrid}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: s.color + '15' }]}>
                <Ionicons name={s.icon} size={22} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('My Services', { screen: 'AddEditService' })}>
              <View style={[styles.actionIcon, { backgroundColor: TINT_LIGHT }]}>
                <Ionicons name="add-circle" size={26} color={TINT} />
              </View>
              <Text style={styles.actionLabel}>Add Service</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Bookings')}>
              <View style={[styles.actionIcon, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="document-text" size={26} color="#F59E0B" />
              </View>
              <Text style={styles.actionLabel}>Bookings</Text>
              {pendingBookings > 0 && (
                <View style={styles.actionBadge}>
                  <Text style={styles.actionBadgeText}>{pendingBookings}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('My Services')}>
              <View style={[styles.actionIcon, { backgroundColor: '#EDE9FE' }]}>
                <Ionicons name="list" size={26} color="#6366F1" />
              </View>
              <Text style={styles.actionLabel}>My Services</Text>
            </TouchableOpacity>
          </View>
        </View>

        {bookings.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Bookings</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Bookings')}>
                <Text style={[styles.seeAll, { color: TINT }]}>See All</Text>
              </TouchableOpacity>
            </View>
            {bookings.slice(0, 3).map((b) => (
              <TouchableOpacity
                key={b._id}
                style={styles.bookingCard}
                onPress={() => navigation.navigate('BookingDetail', { bookingId: b._id })}
              >
                <View style={styles.bookingRow}>
                  <View>
                    <Text style={styles.bookingId}>{b.bookingId || b._id?.slice(-6)}</Text>
                    <Text style={styles.bookingCustomer}>{b.customer?.name || 'Customer'}</Text>
                    <Text style={styles.bookingDate}>{formatDate(b.eventDate)}</Text>
                  </View>
                  <View style={styles.bookingRight}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(b.status) + '20' }]}>
                      <Text style={[styles.statusText, { color: getStatusColor(b.status) }]}>
                        {(b.status || '').replace('_', ' ').toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.bookingAmount}>{formatPrice(b.totalAmount)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: TINT_BG },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: TINT,
    paddingTop: 55,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: { ...typography.body, color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  userName: { ...typography.h2, color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  notifBtn: { padding: 8 },
  badge: { position: 'absolute', top: 6, right: 6, width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444' },
  body: { flex: 1 },
  bodyContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  pendingBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFFBEB', padding: spacing.md, borderRadius: borderRadius.md,
    marginBottom: spacing.lg, borderWidth: 1, borderColor: '#FDE68A',
  },
  pendingText: { flex: 1, color: '#92400E', fontSize: 13 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: spacing.lg },
  statCard: {
    width: (width - spacing.lg * 2 - 12) / 2,
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.md,
    ...shadows.sm,
  },
  statIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { ...typography.h3, fontSize: 22, fontWeight: '700', color: '#1A1A2E' },
  statLabel: { ...typography.caption, color: '#6B7280', marginTop: 2 },
  quickActions: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.h4, fontSize: 17, fontWeight: '700', color: '#1A1A2E', marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionCard: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg,
    padding: spacing.md, alignItems: 'center', ...shadows.sm,
  },
  actionIcon: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  actionLabel: { ...typography.caption, fontWeight: '600', color: '#1A1A2E', textAlign: 'center' },
  actionBadge: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: '#EF4444', borderRadius: 10, minWidth: 20, height: 20,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5,
  },
  actionBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  section: { marginBottom: spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll: { fontWeight: '600', fontSize: 14 },
  bookingCard: {
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.md, padding: spacing.md,
    marginBottom: 10, ...shadows.sm,
  },
  bookingRow: { flexDirection: 'row', justifyContent: 'space-between' },
  bookingId: { ...typography.body, fontWeight: '700', color: '#1A1A2E', fontSize: 14 },
  bookingCustomer: { ...typography.body, color: '#6B7280', fontSize: 13, marginTop: 2 },
  bookingDate: { ...typography.caption, color: '#9CA3AF', marginTop: 2 },
  bookingRight: { alignItems: 'flex-end' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontSize: 11, fontWeight: '700' },
  bookingAmount: { ...typography.body, fontWeight: '700', color: '#1A1A2E', marginTop: 6 },
});
