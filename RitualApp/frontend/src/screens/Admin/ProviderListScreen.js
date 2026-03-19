import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { adminAPI } from '../../services/api';
import { getCategoryLabel } from '../../utils/helpers';
import { spacing, borderRadius, shadows, typography } from '../../theme';
import LoadingScreen from '../../components/LoadingScreen';

const ADMIN_TINT = '#3B52A5';

export default function ProviderListScreen() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProviders = useCallback(async () => {
    try {
      const res = await adminAPI.getPendingProviders();
      const data = res?.data || (Array.isArray(res) ? res : []);
      setProviders(data);
    } catch {
      setProviders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProviders(); }, [fetchProviders]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProviders();
    setRefreshing(false);
  }, [fetchProviders]);

  const handleApprove = (id, name) => {
    Alert.alert('Approve Provider', `Approve ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        onPress: async () => {
          try {
            await adminAPI.approveProvider(id);
            setProviders((prev) => prev.filter((p) => p._id !== id));
            Alert.alert('Done', 'Provider approved');
          } catch (err) {
            Alert.alert('Error', err?.message || 'Failed');
          }
        },
      },
    ]);
  };

  const handleReject = (id, name) => {
    Alert.alert('Reject Provider', `Reject ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminAPI.rejectProvider(id, { reason: 'Application did not meet requirements' });
            setProviders((prev) => prev.filter((p) => p._id !== id));
            Alert.alert('Done', 'Provider rejected');
          } catch (err) {
            Alert.alert('Error', err?.message || 'Failed');
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingScreen message="Loading providers..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Provider Management</Text>
        <Text style={styles.headerCount}>{providers.length} pending</Text>
      </View>

      <FlatList
        data={providers}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ADMIN_TINT} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="shield-checkmark-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No Pending Providers</Text>
            <Text style={styles.emptyText}>All provider applications have been reviewed.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const initial = (item.name || 'P')[0].toUpperCase();
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initial}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.business}>{item.providerProfile?.businessName || ''}</Text>
                  <Text style={styles.detail}>
                    {item.email} - {item.providerProfile?.experience || 0} yrs experience
                  </Text>
                </View>
              </View>

              <View style={styles.catRow}>
                {(item.providerProfile?.categories || []).map((c) => (
                  <View key={c} style={styles.catBadge}>
                    <Text style={styles.catBadgeText}>{getCategoryLabel(c)}</Text>
                  </View>
                ))}
              </View>

              {(item.providerProfile?.serviceAreas || []).length > 0 && (
                <View style={styles.areasRow}>
                  <Ionicons name="location-outline" size={14} color="#6B7280" />
                  <Text style={styles.areasText}>{item.providerProfile.serviceAreas.join(', ')}</Text>
                </View>
              )}

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.approveBtn}
                  onPress={() => handleApprove(item._id, item.name)}
                >
                  <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                  <Text style={styles.approveBtnText}>Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.rejectBtn}
                  onPress={() => handleReject(item._id, item.name)}
                >
                  <Ionicons name="close-circle" size={18} color="#EF4444" />
                  <Text style={styles.rejectBtnText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FF' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    backgroundColor: ADMIN_TINT, paddingTop: 55, paddingBottom: 18, paddingHorizontal: spacing.lg,
  },
  headerTitle: { ...typography.h2, color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  headerCount: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  list: { padding: spacing.lg, paddingBottom: 30 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.md,
    marginBottom: 14, ...shadows.md,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: {
    width: 50, height: 50, borderRadius: 14, backgroundColor: '#EEF2FF',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: ADMIN_TINT },
  cardInfo: { flex: 1 },
  name: { ...typography.body, fontWeight: '700', color: '#1A1A2E', fontSize: 15 },
  business: { ...typography.caption, color: ADMIN_TINT, fontWeight: '600', marginTop: 1 },
  detail: { ...typography.caption, color: '#6B7280', marginTop: 1 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  catBadge: { backgroundColor: '#EEF2FF', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  catBadgeText: { color: ADMIN_TINT, fontSize: 11, fontWeight: '600' },
  areasRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  areasText: { ...typography.caption, color: '#6B7280' },
  actionRow: { flexDirection: 'row', gap: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 },
  approveBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: '#10B981', paddingVertical: 10, borderRadius: borderRadius.md,
  },
  approveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  rejectBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.5, borderColor: '#EF4444', paddingVertical: 10, borderRadius: borderRadius.md,
  },
  rejectBtnText: { color: '#EF4444', fontWeight: '700', fontSize: 14 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { ...typography.h3, color: '#1A1A2E', marginTop: 16 },
  emptyText: { ...typography.body, color: '#9CA3AF', marginTop: 8, textAlign: 'center' },
});
