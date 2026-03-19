import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing, shadows } from '../theme';
import { formatPrice, formatDate, getStatusColor, getEventLabel } from '../utils/helpers';

const EVENT_ICONS = {
  wedding: 'heart-outline',
  puja: 'flame-outline',
  havan: 'flame-outline',
  mundan: 'cut-outline',
  engagement: 'diamond-outline',
  birthday: 'gift-outline',
  anniversary: 'heart-outline',
  housewarming: 'home-outline',
  naming_ceremony: 'book-outline',
  thread_ceremony: 'ribbon-outline',
  funeral: 'flower-outline',
  corporate_event: 'business-outline',
};

export default function BookingCard({ booking, onPress }) {
  const statusColor = getStatusColor(booking.status);
  const bookingId = booking.bookingId || booking._id?.slice(-8) || booking.id || '---';
  const eventIcon = EVENT_ICONS[booking.eventType] || 'calendar-outline';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.eventIconWrap}>
            <Ionicons name={eventIcon} size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.bookingId}>#{bookingId}</Text>
            <Text style={styles.eventType}>{getEventLabel(booking.eventType)}</Text>
          </View>
        </View>
        <View style={[styles.badge, { backgroundColor: statusColor + '20' }]}>
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
          <Text style={[styles.badgeText, { color: statusColor }]}>
            {booking.status?.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.details}>
        <View style={styles.row}>
          <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>{formatDate(booking.eventDate)}</Text>
        </View>
        {booking.venue?.city && (
          <View style={styles.row}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.detailText}>{booking.venue.city}</Text>
          </View>
        )}
        <View style={styles.row}>
          <Ionicons name="layers-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>{booking.items?.length || 0} services</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.total}>{formatPrice(booking.totalAmount)}</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eventIconWrap: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookingId: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  eventType: { ...typography.h4, color: colors.text, marginTop: 2 },
  badge: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs, borderRadius: borderRadius.full, gap: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { ...typography.caption, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.borderLight, marginVertical: spacing.sm },
  details: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  detailText: { ...typography.bodySmall, color: colors.textSecondary },
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  total: { ...typography.h4, color: colors.primary },
});
