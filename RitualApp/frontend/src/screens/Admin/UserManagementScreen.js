import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { adminAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { spacing, borderRadius, shadows, typography } from '../../theme';

const ADMIN_TINT = '#3B52A5';
const ROLE_TABS = ['all', 'customer', 'provider', 'admin'];

const ROLE_COLORS = {
  customer: '#3B82F6',
  provider: '#0D9488',
  admin: '#3B52A5',
};

export default function UserManagementScreen() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      const params = {};
      if (activeTab !== 'all') params.role = activeTab;
      if (search.trim()) params.search = search.trim();
      const res = await adminAPI.getAllUsers(params);
      const data = res?.data || res?.users || (Array.isArray(res) ? res : []);
      setUsers(data);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  }, [fetchUsers]);

  const handleToggleStatus = (userId, name, isActive) => {
    Alert.alert(
      isActive ? 'Deactivate User' : 'Activate User',
      `${isActive ? 'Deactivate' : 'Activate'} ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await adminAPI.toggleUserStatus(userId);
              setUsers((prev) =>
                prev.map((u) => (u._id === userId ? { ...u, isActive: !u.isActive } : u))
              );
            } catch (err) {
              Alert.alert('Error', err?.message || 'Failed to update status');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const initial = item.name?.charAt(0)?.toUpperCase() || '?';
    const roleColor = ROLE_COLORS[item.role] || '#6B7280';
    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <View style={[styles.avatar, { backgroundColor: roleColor + '20' }]}>
            <Text style={[styles.avatarText, { color: roleColor }]}>{initial}</Text>
          </View>
          <View style={styles.cardInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
              {!item.isActive && (
                <View style={styles.inactiveBadge}>
                  <Text style={styles.inactiveBadgeText}>INACTIVE</Text>
                </View>
              )}
            </View>
            <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
            <View style={styles.metaRow}>
              <View style={[styles.roleBadge, { backgroundColor: roleColor + '15' }]}>
                <Text style={[styles.roleBadgeText, { color: roleColor }]}>
                  {item.role?.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.joinDate}>Joined {formatDate(item.createdAt)}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.toggleBtn, item.isActive ? styles.toggleActive : styles.toggleInactive]}
          onPress={() => handleToggleStatus(item._id, item.name, item.isActive)}
        >
          <Ionicons
            name={item.isActive ? 'checkmark-circle' : 'close-circle'}
            size={20}
            color={item.isActive ? '#10B981' : '#EF4444'}
          />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>User Management</Text>
        <Text style={styles.headerCount}>{users.length} users</Text>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search users..."
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <View style={styles.tabBarWrap}>
        <FlatList
          data={ROLE_TABS}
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
                {tab === 'all' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1) + 's'}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ADMIN_TINT} />}
        ListEmptyComponent={
          !loading && (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={64} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No Users Found</Text>
            </View>
          )
        }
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
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFFFFF', marginHorizontal: spacing.lg, marginTop: 12, marginBottom: 8,
    paddingHorizontal: 14, borderRadius: borderRadius.md, ...shadows.sm,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: '#1A1A2E' },
  tabBarWrap: { ...shadows.sm },
  tabBar: { paddingHorizontal: spacing.md, paddingVertical: 8, gap: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFFFFF' },
  tabActive: { backgroundColor: ADMIN_TINT },
  tabText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  tabTextActive: { color: '#FFFFFF' },
  list: { padding: spacing.lg, paddingBottom: 30 },
  card: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.md,
    marginBottom: 12, ...shadows.sm,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 20, fontWeight: '700' },
  cardInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { ...typography.body, fontWeight: '700', color: '#1A1A2E', fontSize: 15, flex: 1 },
  inactiveBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  inactiveBadgeText: { color: '#EF4444', fontSize: 10, fontWeight: '700' },
  email: { ...typography.caption, color: '#6B7280', marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  roleBadgeText: { fontSize: 10, fontWeight: '700' },
  joinDate: { ...typography.caption, color: '#9CA3AF', fontSize: 11 },
  toggleBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  toggleActive: { backgroundColor: '#D1FAE5' },
  toggleInactive: { backgroundColor: '#FEE2E2' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { ...typography.h3, color: '#1A1A2E', marginTop: 16 },
});
