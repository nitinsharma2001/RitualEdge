import React, { useState, useEffect } from 'react';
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
import { bookingAPI, serviceAPI } from '../../services/api';
import {
  formatPrice,
  formatDate,
  getEventLabel,
} from '../../utils/helpers';
import Header from '../../components/Header';
import Button from '../../components/Button';
import Input from '../../components/Input';

const TAX_RATE = 0.18;

const PAYMENT_METHODS = [
  { key: 'upi', label: 'UPI', icon: 'phone-portrait-outline' },
  { key: 'card', label: 'Card', icon: 'card-outline' },
  { key: 'cod', label: 'Cash on Delivery', icon: 'cash-outline' },
];

export default function BookingConfirmScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params || {};
  const {
    eventType,
    eventDate = params.date,
    venue = params.location ? { city: params.location } : {},
    guestCount,
    selectedServices = [],
  } = params;

  const [specialRequirements, setSpecialRequirements] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [servicesWithDetails, setServicesWithDetails] = useState([]);

  useEffect(() => {
    const items = selectedServices.map((item) => ({
      ...item,
      serviceId: item.serviceId || item._id,
      name: item.name || 'Service',
      price: item.price || item.basePrice || 0,
      quantity: item.quantity || 1,
    }));
    setServicesWithDetails(items);
  }, []);

  const removeService = (index) => {
    setServicesWithDetails((prev) => prev.filter((_, i) => i !== index));
  };

  const subtotal = servicesWithDetails.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const handleConfirm = async () => {
    if (servicesWithDetails.length === 0) {
      Alert.alert('Error', 'Please add at least one service.');
      return;
    }
    setLoading(true);
    try {
      const bookingData = {
        eventType,
        eventDate,
        venue: venue || {},
        guestCount: guestCount || 1,
        items: servicesWithDetails.map((s) => ({
          service: s.serviceId || s._id,
          price: s.price || s.basePrice || 0,
          quantity: s.quantity || 1,
          notes: s.notes || '',
        })),
        specialRequirements: specialRequirements.trim() || undefined,
        paymentMethod,
      };

      const res = await bookingAPI.create(bookingData);
      const data = res?.data || res;
      const newBookingId = data._id || data.id;

      Alert.alert(
        'Congratulations!',
        'Your booking has been confirmed successfully.',
        [
          {
            text: 'View Booking',
            onPress: () =>
              navigation.navigate('Bookings', {
                screen: 'BookingDetail',
                params: { bookingId: newBookingId },
              }),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const venueText = typeof venue === 'string'
    ? venue
    : venue ? [venue.address, venue.city].filter(Boolean).join(', ') || 'TBD' : 'TBD';

  return (
    <View style={styles.container}>
      <Header
        title="Confirm Booking"
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Event Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryIconWrap}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </View>
            <Text style={styles.summaryValue}>{getEventLabel(eventType)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <View style={styles.summaryIconWrap}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </View>
            <Text style={styles.summaryValue}>{formatDate(eventDate)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <View style={styles.summaryIconWrap}>
              <Ionicons name="location-outline" size={20} color={colors.primary} />
            </View>
            <Text style={styles.summaryValue}>{venueText}</Text>
          </View>
          {guestCount > 0 && (
            <View style={styles.summaryRow}>
              <View style={styles.summaryIconWrap}>
                <Ionicons name="people-outline" size={20} color={colors.primary} />
              </View>
              <Text style={styles.summaryValue}>{guestCount} guests</Text>
            </View>
          )}
        </View>

        {/* Selected Services */}
        <Text style={styles.sectionTitle}>Selected Services</Text>
        {servicesWithDetails.map((item, idx) => (
          <View key={idx} style={styles.serviceCard}>
            <View style={styles.serviceContent}>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>
                  {item.name || 'Service'}
                </Text>
                {(item.provider?.name || item.service?.provider?.name) && (
                  <Text style={styles.providerName}>
                    {item.provider?.name || item.service?.provider?.name}
                  </Text>
                )}
              </View>
              <View style={styles.serviceRight}>
                <Text style={styles.servicePrice}>
                  {formatPrice((item.price || 0) * (item.quantity || 1))}
                </Text>
                <TouchableOpacity
                  onPress={() => removeService(idx)}
                  style={styles.removeBtn}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close-circle" size={24} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.quantityText}>
              Qty: {item.quantity || 1}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        {/* Price Calculation */}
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
        <Input
          label="Special Requirements"
          placeholder="Any special requests?"
          value={specialRequirements}
          onChangeText={setSpecialRequirements}
          multiline
          numberOfLines={4}
        />

        {/* Payment Method */}
        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.paymentOptions}>
          {PAYMENT_METHODS.map((method) => (
            <TouchableOpacity
              key={method.key}
              style={[
                styles.paymentOption,
                paymentMethod === method.key && styles.paymentOptionActive,
              ]}
              onPress={() => setPaymentMethod(method.key)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={method.icon}
                size={22}
                color={
                  paymentMethod === method.key
                    ? colors.primary
                    : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.paymentLabel,
                  paymentMethod === method.key && styles.paymentLabelActive,
                ]}
              >
                {method.label}
              </Text>
              <View
                style={[
                  styles.radioOuter,
                  paymentMethod === method.key && styles.radioOuterActive,
                ]}
              >
                {paymentMethod === method.key && (
                  <View style={styles.radioInner} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Confirm Button */}
        <Button
          title={`Confirm & Pay ${formatPrice(total)}`}
          onPress={handleConfirm}
          loading={loading}
          style={styles.confirmBtn}
          size="lg"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  summaryIconWrap: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryValue: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  serviceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  serviceContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  serviceRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  servicePrice: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  removeBtn: {
    padding: spacing.xs,
  },
  quantityText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.lg,
  },
  priceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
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
    fontSize: 20,
  },
  paymentOptions: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  paymentOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '08',
  },
  paymentLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  paymentLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterActive: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  confirmBtn: {
    marginTop: spacing.sm,
  },
});
