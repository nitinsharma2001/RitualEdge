import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
} from '../../theme';
import {
  formatPrice,
  formatDate,
  getStatusColor,
  getEventLabel,
} from '../../utils/helpers';
import { bookingAPI, paymentAPI } from '../../services/api';
import Header from '../../components/Header';
import Button from '../../components/Button';
import LoadingScreen from '../../components/LoadingScreen';

const TAX_RATE = 0.18;

const STATUS_ICONS = {
  pending: 'hourglass',
  confirmed: 'checkmark-circle',
  completed: 'trophy',
  cancelled: 'close-circle',
};

const CATEGORY_ICONS = {
  pandit: 'book-outline',
  catering: 'restaurant-outline',
  photography: 'camera-outline',
  videography: 'videocam-outline',
  venue: 'business-outline',
  hotel: 'bed-outline',
  decoration: 'flower-outline',
  clothing: 'shirt-outline',
  tailoring: 'cut-outline',
  event_supplies: 'cube-outline',
  transport: 'car-outline',
  logistics: 'car-outline',
  cleaning: 'broom-outline',
  online_puja: 'laptop-outline',
};

export default function BookingDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { bookingId } = route.params || {};
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBooking = useCallback(async () => {
    if (!bookingId) return;
    try {
      const res = await bookingAPI.getById(bookingId);
      const data = res?.data || res;
      setBooking(data);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to load booking');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  const handlePayNow = async () => {
    setActionLoading(true);
    try {
      await paymentAPI.initiate({ bookingId, method: 'upi' });
      Alert.alert(
        'Payment Initiated',
        'Complete the payment in your UPI app.'
      );
      fetchBooking();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to initiate payment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelBooking = () => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setActionLoading(true);
            try {
              await bookingAPI.updateStatus(bookingId, {
                status: 'cancelled',
                reason: 'User requested cancellation',
              });
              fetchBooking();
            } catch (err) {
              Alert.alert('Error', err.message || 'Failed to cancel booking');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleTrackStatus = () => {
    const statusOrder = ['pending', 'confirmed', 'in_progress', 'completed'];
    const currentIdx = statusOrder.indexOf(booking.status);
    const timeline = statusOrder.map((s, i) => `${i <= currentIdx ? '✓' : '○'} ${s.replace('_', ' ').toUpperCase()}`).join('\n');
    Alert.alert('Booking Status', timeline);
  };

  const handleRateService = (item) => {
    navigation.navigate('WriteReview', {
      serviceId: item.service?._id || item.serviceId,
      bookingId,
      itemId: item._id || item.id,
    });
  };

  if (loading || !booking) {
    return <LoadingScreen message="Loading booking..." />;
  }

  const statusColor = getStatusColor(booking.status);
  const statusIcon = STATUS_ICONS[booking.status] || 'help-circle-outline';
  const items = booking.items || [];
  const subtotal =
    booking.subtotal ??
    items.reduce(
      (sum, i) => sum + (i.price || 0) * (i.quantity || 1),
      0
    );
  const tax = booking.taxAmount ?? subtotal * TAX_RATE;
  const total = booking.totalAmount ?? subtotal + tax;
  const displayId =
    booking.bookingId || booking._id?.slice(-8) || booking.id || '---';
  const venueText = booking.venue
    ? [booking.venue.address, booking.venue.city]
        .filter(Boolean)
        .join(', ')
    : null;

  return (
    <View style={styles.container}>
      <Header
        title="Booking Details"
        subtitle={`#${displayId}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Banner - full-width colored bar */}
        <View
          style={[
            styles.statusBanner,
            { backgroundColor: statusColor },
          ]}
        >
          <Ionicons name={statusIcon} size={24} color="#FFFFFF" />
          <Text style={styles.statusBannerText}>
            {String(booking.status || '')
              .replace('_', ' ')
              .toUpperCase()}
          </Text>
        </View>

        {/* Event Info Card */}
        <View style={styles.card}>
          <View style={styles.eventRow}>
            <View style={styles.eventIconWrap}>
              <Ionicons name="calendar-outline" size={22} color={colors.primary} />
            </View>
            <Text style={styles.eventLabel}>
              {getEventLabel(booking.eventType)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.infoText}>{formatDate(booking.eventDate)}</Text>
          </View>
          {venueText && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.infoText}>{venueText}</Text>
            </View>
          )}
          {booking.guestCount > 0 && (
            <View style={styles.infoRow}>
              <Ionicons name="people-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.infoText}>
                {booking.guestCount} guest{booking.guestCount !== 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>

        {/* Booked Services */}
        <Text style={styles.sectionTitle}>Booked Services</Text>
        {items.map((item) => {
          const category = item.service?.category || item.category;
          const catIcon = CATEGORY_ICONS[category] || 'layers-outline';
          const itemStatusColor = getStatusColor(item.status);
          const isReviewed = item.reviewed || item.hasReview;
          return (
            <View key={item._id || item.id} style={styles.serviceCard}>
              <View style={styles.serviceHeader}>
                <View style={styles.serviceIconWrap}>
                  <Ionicons name={catIcon} size={20} color={colors.primary} />
                </View>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>
                    {item.service?.name || item.serviceName || 'Service'}
                  </Text>
                  {(item.provider?.name || item.providerName) && (
                    <Text style={styles.providerName}>
                      {item.provider?.name || item.providerName}
                    </Text>
                  )}
                </View>
                <View
                  style={[
                    styles.itemBadge,
                    { backgroundColor: itemStatusColor + '20' },
                  ]}
                >
                  <Text
                    style={[styles.itemBadgeText, { color: itemStatusColor }]}
                  >
                    {String(item.status || 'pending').replace('_', ' ')}
                  </Text>
                </View>
              </View>
              <View style={styles.serviceFooter}>
                <Text style={styles.servicePrice}>
                  {formatPrice((item.price || 0) * (item.quantity || 1))}
                </Text>
                {booking.status === 'completed' && !isReviewed && (
                  <Button
                    title="Rate Services"
                    variant="outline"
                    size="sm"
                    onPress={() => handleRateService(item)}
                  />
                )}
              </View>
            </View>
          );
        })}

        {/* Price Breakdown */}
        <View style={styles.priceCard}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>{formatPrice(subtotal)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>GST (18%)</Text>
            <Text style={styles.priceValue}>{formatPrice(tax)}</Text>
          </View>
          <View style={styles.priceDivider} />
          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>
        </View>

        {/* Special Requirements */}
        {booking.specialRequirements && (
          <View style={styles.requirementsCard}>
            <Ionicons name="document-text-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.requirementsText}>
              {booking.specialRequirements}
            </Text>
          </View>
        )}

        {/* Cancellation Reason */}
        {booking.status === 'cancelled' && (booking.cancellationReason || booking.reason) && (
          <View style={styles.reasonCard}>
            <Text style={styles.reasonText}>
              Cancellation Reason: {booking.cancellationReason || booking.reason}
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        {booking.status === 'pending' && (
          <View style={styles.actions}>
            <Button
              title="Pay Now"
              onPress={handlePayNow}
              loading={actionLoading}
              style={styles.actionBtn}
            />
            <Button
              title="Cancel"
              variant="outline"
              onPress={handleCancelBooking}
              disabled={actionLoading}
              style={[styles.actionBtn, { borderColor: colors.error }]}
              textStyle={{ color: colors.error }}
            />
          </View>
        )}
        {booking.status === 'confirmed' && (
          <View style={styles.actions}>
            <Button
              title="Track Status"
              onPress={handleTrackStatus}
              style={styles.actionBtn}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  statusBannerText: {
    ...typography.h4,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  eventIconWrap: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  eventLabel: {
    ...typography.h4,
    color: colors.text,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  infoText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  serviceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  serviceHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  serviceIconWrap: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  serviceInfo: { flex: 1 },
  serviceName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  providerName: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  itemBadgeText: {
    ...typography.caption,
    fontWeight: '600',
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  servicePrice: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  priceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    ...shadows.sm,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  priceLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  priceValue: {
    ...typography.body,
    color: colors.text,
  },
  priceDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.sm,
  },
  totalLabel: {
    ...typography.h4,
    color: colors.text,
  },
  totalValue: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '700',
  },
  requirementsCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  requirementsText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  reasonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.error + '15',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  reasonText: {
    ...typography.bodySmall,
    color: colors.error,
    flex: 1,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  actionBtn: {
    marginBottom: spacing.sm,
  },
});
