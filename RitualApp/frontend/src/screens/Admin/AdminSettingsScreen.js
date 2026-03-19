import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { spacing, borderRadius, shadows, typography } from '../../theme';

const ADMIN_TINT = '#3B52A5';
const ADMIN_LIGHT = '#EEF2FF';

const MENU_SECTIONS = [
  {
    title: 'Account',
    items: [
      { id: 'edit', icon: 'person-outline', label: 'Edit Profile', screen: 'EditProfile' },
      { id: 'notifications', icon: 'notifications-outline', label: 'Notifications', screen: 'Notifications' },
      { id: 'security', icon: 'shield-outline', label: 'Security', alert: { title: 'Security', msg: 'Two-factor authentication and advanced security settings coming soon.' } },
    ],
  },
  {
    title: 'Platform',
    items: [
      { id: 'analytics', icon: 'analytics-outline', label: 'Revenue Analytics', alert: { title: 'Analytics', msg: 'Detailed revenue analytics dashboard coming in next update.' } },
      { id: 'categories', icon: 'pricetags-outline', label: 'Service Categories', alert: { title: 'Categories', msg: 'Category management feature coming soon.' } },
      { id: 'commissions', icon: 'cash-outline', label: 'Commission Settings', alert: { title: 'Commission', msg: 'Commission rate configuration coming soon.' } },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'about', icon: 'information-circle-outline', label: 'About RitualEdge', alert: { title: 'RitualEdge', msg: 'Version 1.0.0\nAdmin Console\nYour Complete Event Management Platform' } },
      { id: 'help', icon: 'help-circle-outline', label: 'Help & Support', alert: { title: 'Support', msg: 'Email: admin@ritualedge.com\nPhone: +91 9999999999' } },
      { id: 'logs', icon: 'document-text-outline', label: 'System Logs', alert: { title: 'Logs', msg: 'System logging and audit trail coming soon.' } },
    ],
  },
];

export default function AdminSettingsScreen({ navigation }) {
  const { user, logout } = useAuth();

  const handleMenuPress = (item) => {
    if (item.screen) {
      navigation.navigate(item.screen);
    } else if (item.alert) {
      Alert.alert(item.alert.title, item.alert.msg);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'A';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <View style={styles.adminBadge}>
              <Ionicons name="shield-checkmark" size={12} color={ADMIN_TINT} />
              <Text style={styles.adminBadgeText}>ADMINISTRATOR</Text>
            </View>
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
                      <Ionicons name={item.icon} size={20} color={ADMIN_TINT} />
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

        <Text style={styles.version}>RitualEdge v1.0.0</Text>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FF' },
  header: {
    backgroundColor: ADMIN_TINT, paddingTop: 55, paddingBottom: 18, paddingHorizontal: spacing.lg,
  },
  headerTitle: { ...typography.h2, color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  body: { flex: 1 },
  bodyContent: { padding: spacing.lg },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, padding: spacing.lg,
    marginBottom: spacing.lg, ...shadows.sm,
  },
  avatar: {
    width: 64, height: 64, borderRadius: 18, backgroundColor: ADMIN_LIGHT,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 26, fontWeight: '700', color: ADMIN_TINT },
  profileInfo: { flex: 1 },
  profileName: { ...typography.h3, color: '#1A1A2E', fontWeight: '700' },
  profileEmail: { ...typography.caption, color: '#6B7280', marginTop: 2 },
  adminBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: ADMIN_LIGHT, alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, marginTop: 6,
  },
  adminBadgeText: { color: ADMIN_TINT, fontSize: 10, fontWeight: '700' },
  menuSection: { marginBottom: spacing.lg },
  menuSectionTitle: {
    ...typography.caption, color: '#6B7280', fontWeight: '600', marginBottom: 8,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, ...shadows.sm },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: spacing.md,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIconWrap: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: ADMIN_LIGHT,
    alignItems: 'center', justifyContent: 'center',
  },
  menuItemLabel: { ...typography.body, color: '#1A1A2E', fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#FEF2F2', padding: spacing.md, borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  logoutText: { color: '#EF4444', fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', color: '#9CA3AF', fontSize: 12, marginTop: 8 },
});
