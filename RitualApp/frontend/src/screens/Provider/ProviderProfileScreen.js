import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { getCategoryLabel } from '../../utils/helpers';
import { spacing, borderRadius, shadows, typography } from '../../theme';

const TINT = '#0D9488';

const MENU_SECTIONS = [
  {
    title: 'Account',
    items: [
      { id: 'edit', icon: 'person-outline', label: 'Edit Profile', screen: 'EditProfile' },
      { id: 'notifications', icon: 'notifications-outline', label: 'Notifications', screen: 'Notifications' },
    ],
  },
  {
    title: 'More',
    items: [
      { id: 'about', icon: 'information-circle-outline', label: 'About RitualEdge' },
      { id: 'help', icon: 'help-circle-outline', label: 'Help & Support' },
      { id: 'rate', icon: 'star-outline', label: 'Rate Us' },
    ],
  },
];

export default function ProviderProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const pp = user?.providerProfile || {};

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const handleMenuPress = (item) => {
    if (item.screen) {
      navigation.navigate(item.screen);
    } else if (item.id === 'about') {
      Alert.alert('RitualEdge', 'Version 1.0.0\nYour Complete Event Partner');
    } else if (item.id === 'help') {
      Alert.alert('Help & Support', 'Email: support@ritualedge.com\nPhone: +91 9999999999');
    } else if (item.id === 'rate') {
      Alert.alert('Rate Us', 'Thank you! Rating feature will be available soon.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'P';
  const statusColor = pp.status === 'approved' ? '#10B981' : pp.status === 'pending' ? '#F59E0B' : '#EF4444';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.businessName}>{pp.businessName || 'Service Provider'}</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusBadgeText, { color: statusColor }]}>
              {(pp.status || 'pending').toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={TINT} />}
        showsVerticalScrollIndicator={false}
      >
        {(pp.categories || []).length > 0 && (
          <View style={styles.catSection}>
            <Text style={styles.catSectionTitle}>Service Categories</Text>
            <View style={styles.catRow}>
              {pp.categories.map((c) => (
                <View key={c} style={styles.catChip}>
                  <Text style={styles.catChipText}>{getCategoryLabel(c)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{pp.rating?.toFixed(1) || '0.0'}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{pp.reviewCount || 0}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{pp.experience || 0}</Text>
            <Text style={styles.statLabel}>Years Exp.</Text>
          </View>
        </View>

        {MENU_SECTIONS.map((section) => (
          <View key={section.title} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, idx) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.menuItem, idx < section.items.length - 1 && styles.menuItemBorder]}
                  onPress={() => handleMenuPress(item)}
                  activeOpacity={0.6}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIconWrap}>
                      <Ionicons name={item.icon} size={20} color={TINT} />
                    </View>
                    <Text style={styles.menuItemLabel}>{item.label}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDFA' },
  header: {
    alignItems: 'center', backgroundColor: TINT,
    paddingTop: 55, paddingBottom: 24, borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#FFFFFF' },
  statusDot: {
    position: 'absolute', bottom: 2, right: 2, width: 16, height: 16,
    borderRadius: 8, borderWidth: 2.5, borderColor: TINT,
  },
  name: { ...typography.h2, color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  businessName: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginTop: 2 },
  statusRow: { marginTop: 8 },
  statusBadge: { paddingHorizontal: 14, paddingVertical: 4, borderRadius: 12 },
  statusBadgeText: { fontSize: 12, fontWeight: '700' },
  body: { flex: 1 },
  bodyContent: { padding: spacing.lg },
  catSection: { marginBottom: spacing.lg },
  catSectionTitle: { ...typography.label, color: '#1A1A2E', fontWeight: '600', marginBottom: 8 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: { backgroundColor: '#CCFBF1', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  catChipText: { color: TINT, fontSize: 13, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg,
    padding: spacing.md, marginBottom: spacing.lg, ...shadows.sm,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { ...typography.h3, fontWeight: '700', color: '#1A1A2E' },
  statLabel: { ...typography.caption, color: '#6B7280', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#F3F4F6' },
  menuSection: { marginBottom: spacing.lg },
  menuSectionTitle: { ...typography.caption, color: '#6B7280', fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, ...shadows.sm },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIconWrap: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F0FDFA', alignItems: 'center', justifyContent: 'center' },
  menuItemLabel: { ...typography.body, color: '#1A1A2E', fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#FEF2F2', padding: spacing.md, borderRadius: borderRadius.lg,
  },
  logoutText: { color: '#EF4444', fontWeight: '700', fontSize: 15 },
});
