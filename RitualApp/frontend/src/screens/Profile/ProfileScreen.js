import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
} from '../../theme';
import { useAuth } from '../../context/AuthContext';

const MENU_SECTIONS = [
  {
    title: 'Account',
    items: [
      { id: 'edit', icon: 'person-outline', label: 'Edit Profile', screen: 'EditProfile' },
      { id: 'bookings', icon: 'calendar-outline', label: 'My Bookings', screen: 'BookingList', tab: 'Bookings' },
      { id: 'payments', icon: 'card-outline', label: 'Payment History', screen: 'PaymentHistory' },
    ],
  },
  {
    title: 'Services',
    items: [
      { id: 'notifications', icon: 'notifications-outline', label: 'Notifications', screen: 'Notifications' },
      { id: 'provider', icon: 'briefcase-outline', label: 'Become a Provider', screen: 'RegisterProvider' },
    ],
  },
  {
    title: 'More',
    items: [
      { id: 'about', icon: 'information-circle-outline', label: 'About', screen: null },
      { id: 'help', icon: 'help-circle-outline', label: 'Help & Support', screen: null },
      { id: 'rate', icon: 'star-outline', label: 'Rate Us', screen: null },
    ],
  },
];

export default function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  const getInitials = () => {
    const name = user?.name || user?.firstName || user?.email || 'U';
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const role = user?.role || 'customer';
  const stats = {
    bookings: user?.stats?.bookings ?? 0,
    reviews: user?.stats?.reviews ?? 0,
    points: user?.stats?.points ?? 0,
  };

  const handleMenuPress = (item) => {
    if (item.tab) {
      navigation.navigate(item.tab, { screen: item.screen });
    } else if (item.screen) {
      navigation.navigate(item.screen);
    } else if (item.id === 'about') {
      Alert.alert('About', 'RitualEdge - Your trusted partner for rituals and events.');
    } else if (item.id === 'help') {
      Alert.alert('Help & Support', 'Contact us at support@ritualedge.com');
    } else if (item.id === 'rate') {
      Alert.alert('Rate Us', 'Thank you for using RitualEdge! Please rate us on the App Store.');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      {/* Custom Header - Primary solid color ~200 height */}
      <View style={[styles.headerGradient, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: 0 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar - overlapping gradient and white area */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials()}</Text>
          </View>
          <Text style={styles.name}>
            {user?.name || user?.firstName || 'User'}
          </Text>
          <Text style={styles.email}>{user?.email || ''}</Text>
          {user?.phone && (
            <Text style={styles.phone}>{user.phone}</Text>
          )}
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {(role || 'customer').replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Stats Row - 3 columns */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.bookings}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.reviews}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.points}</Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
        </View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map((section) => {
          const filteredItems = section.items;
          if (filteredItems.length === 0) return null;
          return (
            <View key={section.title} style={styles.menuSection}>
              <Text style={styles.menuSectionTitle}>{section.title}</Text>
              <View style={styles.menuCard}>
                {filteredItems.map((item, idx) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.menuRow,
                      idx < filteredItems.length - 1 && styles.menuRowBorder,
                    ]}
                    onPress={() => handleMenuPress(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={item.icon}
                      size={22}
                      color={colors.textSecondary}
                    />
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={colors.textLight}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutRow}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={22} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerGradient: {
    height: 200,
    backgroundColor: colors.primary,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  headerPlaceholder: {
    flex: 1,
  },
  scroll: { flex: 1 },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  avatarSection: {
    alignItems: 'center',
    marginTop: -50,
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
    borderWidth: 4,
    borderColor: colors.background,
  },
  avatarText: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '700',
  },
  name: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
  },
  email: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  phone: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  roleBadge: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primary + '20',
    borderRadius: borderRadius.full,
  },
  roleText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: '700',
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.borderLight,
  },
  menuSection: {
    marginBottom: spacing.lg,
  },
  menuSectionTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  menuLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  logoutText: {
    ...typography.body,
    color: colors.error,
    fontWeight: '600',
  },
});
