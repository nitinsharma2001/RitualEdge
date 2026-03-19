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
import { adminAPI } from '../../services/api';
import { formatPrice, formatDate, getStatusColor, getEventLabel } from '../../utils/helpers';
import { spacing, borderRadius, shadows, typography } from '../../theme';
import LoadingScreen from '../../components/LoadingScreen';

const { width } = Dimensions.get('window');
const ADMIN_TINT = '#3B52A5';
const ADMIN_LIGHT = '#EEF2FF';
const ADMIN_BG = '#F5F7FF';

const STAT_CARDS = [
  { key: 'totalUsers', label: 'Users', icon: 'people', color: '#3B82F6' },
  { key: 'totalProviders', label: 'Providers', icon: 'briefcase', color: '#10B981' },
  { key: 'totalBookings', label: 'Bookings', icon: 'calendar', color: '#8B5CF6' },
  { key: 'totalRevenue', label: 'Revenue', icon: 'cash', color: '#F59E0B' },
  { key: 'commissionEarned', label: 'Commission', icon: 'trending-up', color: ADMIN_TINT },
  { key: 'pendingApprovals', label: 'Pending', icon: 'hourglass', color: '#EF4444' },
];

export default function AdminDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await adminAPI.getDashboard();
      setDashboard(res?.data || res);
    } catch {
      setDashboard(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboard();
  }, [fetchDashboard]);

  const getStatValue = (key) => {
    if (!dashboard) return '0';
    const val = dashboard[key];
    if (key === 'totalRevenue' || key === 'commissionEarned') return formatPrice(val || 0);
    return String(val ?? 0);
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  if (loading && !dashboard) return <LoadingScreen message="Loading dashboard..." />;

  const recentBookings = dashboard?.recentBookings || dashboard?.bookings || [];
  const pendingCount = dashboard?.pendingApprovals ?? dashboard?.pendingProviders ?? 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Admin Panel</Text>
          <Text style={styles.userName}>{user?.name || 'Administrator'}</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ADMIN_TINT} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.welcomeBanner}>
          <View>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            <Text style={styles.welcomeDate}>{today}</Text>
          </View>
          <View style={styles.welcomeIcon}>
            <Ionicons name="shield-checkmark" size={32} color={ADMIN_TINT} />
          </View>
        </View>

        <View style={styles.statsGrid}>
          {STAT_CARDS.map((stat) => (
            <View key={stat.key} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: stat.color + '15' }]}>
                <Ionicons name={stat.icon} size={22} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{getStatValue(stat.key)}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {pendingCount > 0 && (
          <TouchableOpacity
            style={styles.pendingCard}
            onPress={() => navigation.navigate('Providers')}
            activeOpacity={0.7}
          >
            <View style={styles.pendingLeft}>
              <View style={styles.pendingIconWrap}>
                <Ionicons name="people" size={22} color="#F59E0B" />
              </View>
              <View>
                <Text style={styles.pendingTitle}>{pendingCount} Pending Approvals</Text>
                <Text style={styles.pendingSubtitle}>Provider applications need review</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        )}

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Users')}>
              <View style={[styles.actionIcon, { backgroundColor: '#DBEAFE' }]}>
                <Ionicons name="people" size={24} color="#3B82F6" />
              </View>
              <Text style={styles.actionLabel}>Manage Users</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Providers')}>
              <View style={[styles.actionIcon, { backgroundColor: '#D1FAE5' }]}>
                <Ionicons name="shield-checkmark" size={24} color="#10B981" />
              </View>
              <Text style={styles.actionLabel}>Providers</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Settings')}>
              <View style={[styles.actionIcon, { backgroundColor: ADMIN_LIGHT }]}>
                <Ionicons name="settings" size={24} color={ADMIN_TINT} />
              </View>
              <Text style={styles.actionLabel}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Bookings</Text>
          {recentBookings.slice(0, 5).map((booking) => {
            const sc = getStatusColor(booking.status);
            return (
              <TouchableOpacity
                key={booking._id || booking.id}
                style={styles.bookingCard}
                onPress={() => navigation.navigate('BookingDetail', { bookingId: booking._id })}
              >
                <View style={styles.bookingHeader}>
                  <Text style={styles.bookingCustomer}>
                    {booking.customer?.name || booking.user?.name || 'Customer'}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: sc + '20' }]}>
                    <Text style={[styles.statusText, { color: sc }]}>
                      {(booking.status || '').replace('_', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.bookingEvent}>
                  {getEventLabel(booking.eventType)} - {formatDate(booking.eventDate)}
                </Text>
                <Text style={styles.bookingAmount}>{formatPrice(booking.totalAmount || 0)}</Text>
              </TouchableOpacity>
            );
          })}
          {recentBookings.length === 0 && (
            <View style={styles.emptyCard}>
              <Ionicons name="calendar-outline" size={40} color="#D1D5DB" />
              <Text style={styles.emptyText}>No recent bookings</Text>
            </View>
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: ADMIN_BG },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: ADMIN_TINT, paddingTop: 55, paddingBottom: 20, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  greeting: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  userName: { ...typography.h2, color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  notifBtn: { padding: 8 },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  welcomeBanner: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.lg,
    marginBottom: spacing.lg, ...shadows.sm,
  },
  welcomeText: { ...typography.h3, color: '#1A1A2E' },
  welcomeDate: { ...typography.bodySmall, color: '#6B7280', marginTop: 4 },
  welcomeIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: ADMIN_LIGHT, alignItems: 'center', justifyContent: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: spacing.lg },
  statCard: {
    width: (width - spacing.lg * 2 - 12) / 2,
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.md, ...shadows.sm,
  },
  statIconWrap: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { ...typography.h3, fontSize: 22, fontWeight: '700', color: '#1A1A2E' },
  statLabel: { ...typography.caption, color: '#6B7280', marginTop: 2 },
  pendingCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFBEB', borderRadius: borderRadius.lg, padding: spacing.md,
    marginBottom: spacing.lg, borderWidth: 1, borderColor: '#FDE68A',
  },
  pendingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pendingIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' },
  pendingTitle: { ...typography.body, fontWeight: '700', color: '#92400E' },
  pendingSubtitle: { ...typography.caption, color: '#B45309' },
  quickActions: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.h4, fontSize: 17, fontWeight: '700', color: '#1A1A2E', marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.md, alignItems: 'center', ...shadows.sm },
  actionIcon: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  actionLabel: { ...typography.caption, fontWeight: '600', color: '#1A1A2E', textAlign: 'center' },
  section: { marginBottom: spacing.lg },
  bookingCard: {
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.md, padding: spacing.md,
    marginBottom: 10, ...shadows.sm,
  },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bookingCustomer: { ...typography.body, fontWeight: '600', color: '#1A1A2E' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontSize: 11, fontWeight: '700' },
  bookingEvent: { ...typography.bodySmall, color: '#6B7280', marginTop: 4 },
  bookingAmount: { ...typography.body, color: ADMIN_TINT, fontWeight: '700', marginTop: 4 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: borderRadius.md, padding: spacing.xl, alignItems: 'center', ...shadows.sm },
  emptyText: { ...typography.body, color: '#6B7280', marginTop: 8 },
});
