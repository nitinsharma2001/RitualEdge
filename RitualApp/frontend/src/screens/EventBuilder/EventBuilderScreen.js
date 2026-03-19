import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { eventAPI } from '../../services/api';
import { getEventLabel, getCategoryLabel, formatPrice } from '../../utils/helpers';
import { getCategoryImage } from '../../utils/images';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - spacing.lg * 2 - spacing.sm) / 2;

const EVENT_ICONS = {
  wedding: 'heart',
  puja: 'flame',
  havan: 'bonfire',
  mundan: 'happy',
  engagement: 'diamond',
  birthday: 'gift',
  anniversary: 'ribbon',
  housewarming: 'home',
  naming_ceremony: 'happy',
  thread_ceremony: 'ribbon',
  funeral: 'flower',
  corporate_event: 'briefcase',
  other: 'ellipsis-horizontal',
};

const CATEGORIES = [
  { key: 'pandit', icon: 'book-outline', label: 'Pandit' },
  { key: 'catering', icon: 'restaurant-outline', label: 'Catering' },
  { key: 'photography', icon: 'camera-outline', label: 'Photography' },
  { key: 'videography', icon: 'videocam-outline', label: 'Videography' },
  { key: 'venue', icon: 'business-outline', label: 'Venue' },
  { key: 'decoration', icon: 'flower-outline', label: 'Decoration' },
];

function StepIndicator({ currentStep }) {
  const steps = ['Details', 'Services', 'Review'];
  return (
    <View style={styles.stepIndicator}>
      {steps.map((label, i) => (
        <React.Fragment key={i}>
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, i + 1 === currentStep && styles.stepCircleActive]}>
              <Text style={[styles.stepNum, i + 1 === currentStep && styles.stepNumActive]}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, i + 1 === currentStep && styles.stepLabelActive]}>{label}</Text>
          </View>
          {i < steps.length - 1 && (
            <View style={[styles.stepLine, i + 1 < currentStep && styles.stepLineActive]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

function ServiceCompactCard({ service, selected, onPress, index }) {
  const imageUri = service?.images?.[0] || getCategoryImage(service?.category, index);
  return (
    <TouchableOpacity
      style={[styles.serviceCompactCard, selected && styles.serviceCompactCardSelected]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.serviceCompactCheck}>
        <Ionicons
          name={selected ? 'checkbox' : 'square-outline'}
          size={24}
          color={selected ? colors.primary : colors.textSecondary}
        />
      </View>
      <Image source={{ uri: imageUri }} style={styles.serviceCompactImage} resizeMode="cover" />
      <View style={styles.serviceCompactContent}>
        <Text style={styles.serviceCompactName} numberOfLines={1}>{service.name}</Text>
        <View style={styles.serviceCompactMeta}>
          <View style={styles.serviceCompactRating}>
            <Ionicons name="star" size={12} color={colors.star} />
            <Text style={styles.serviceCompactRatingText}>{service.rating?.toFixed(1) || '0.0'}</Text>
          </View>
          <Text style={styles.serviceCompactPrice}>{formatPrice(service.basePrice)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function EventBuilderScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const {
    eventType: paramEventType,
    date: paramDate,
    budget: paramBudget,
    location: paramLocation,
    guestCount: paramGuestCount,
    categories: paramCategories,
    serviceId,
  } = route.params || {};

  const [step, setStep] = useState(1);
  const [eventType] = useState(paramEventType || 'wedding');
  const [date, setDate] = useState(paramDate || '');
  const [location, setLocation] = useState(paramLocation || '');
  const [guestCount, setGuestCount] = useState(paramGuestCount ? String(paramGuestCount) : '');
  const [budget, setBudget] = useState(paramBudget ? String(paramBudget) : '');
  const [selectedCategories, setSelectedCategories] = useState(
    paramCategories || ['pandit', 'catering', 'photography', 'venue', 'decoration']
  );
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedServices, setSelectedServices] = useState({});
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const toggleCategory = (key) => {
    setSelectedCategories((prev) =>
      prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]
    );
  };

  const toggleServiceSelection = (category, service) => {
    setSelectedServices((prev) => {
      const next = { ...prev };
      if (!next[category]) next[category] = [];
      const idx = (next[category] || []).findIndex((s) => s._id === service._id);
      if (idx >= 0) {
        next[category] = next[category].filter((s) => s._id !== service._id);
        if (next[category].length === 0) delete next[category];
      } else {
        next[category] = [...(next[category] || []), service];
      }
      return next;
    });
  };

  const handleGetSuggestions = async () => {
    if (!date.trim()) {
      Alert.alert('Required', 'Please enter the event date.');
      return;
    }
    if (selectedCategories.length === 0) {
      Alert.alert('Required', 'Please select at least one category.');
      return;
    }

    try {
      setLoading(true);
      setSuggestions(null);
      const res = await eventAPI.buildCustom({
        eventType,
        date: date.trim(),
        budget: budget ? Number(budget) : undefined,
        location: location.trim() || undefined,
        guestCount: guestCount ? Number(guestCount) : undefined,
        categories: selectedCategories,
      });
      setSuggestions(res?.data || null);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to get suggestions.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmBooking = () => {
    const allSelected = Object.values(selectedServices).flat();
    if (allSelected.length === 0) {
      Alert.alert('Select Services', 'Please select at least one service from the suggestions.');
      return;
    }
    navigation.navigate('BookingConfirm', {
      eventType,
      eventDate: date,
      venue: { city: location },
      guestCount: guestCount ? Number(guestCount) : undefined,
      selectedServices: allSelected.map((s) => ({
        serviceId: s._id,
        name: s.name,
        price: s.basePrice || 0,
        category: s.category,
        provider: s.provider,
        quantity: 1,
      })),
      specialRequirements: specialRequirements.trim() || undefined,
    });
  };

  const allSelected = Object.values(selectedServices).flat();
  const subtotal = allSelected.reduce((sum, s) => sum + (s.basePrice || 0), 0);
  const gst = subtotal * 0.18;
  const total = subtotal + gst;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Event Builder</Text>
      </View>

      <StepIndicator currentStep={step} />

      {showDatePicker && (
        <View style={styles.datePickerOverlay}>
          <View style={styles.datePickerModal}>
            <Text style={styles.datePickerTitle}>Select Event Date</Text>
            <ScrollView style={styles.datePickerScroll} showsVerticalScrollIndicator={false}>
              {Array.from({ length: 90 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i + 1);
                const formatted = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                const dayName = d.toLocaleDateString('en-IN', { weekday: 'short' });
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.dateOption, date === formatted && styles.dateOptionSelected]}
                    onPress={() => { setDate(formatted); setShowDatePicker(false); }}
                  >
                    <Text style={[styles.dateOptionDay, date === formatted && styles.dateOptionTextSelected]}>{dayName}</Text>
                    <Text style={[styles.dateOptionText, date === formatted && styles.dateOptionTextSelected]}>{formatted}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={styles.datePickerClose} onPress={() => setShowDatePicker(false)}>
              <Text style={styles.datePickerCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Step 1: Event Details */}
          {step === 1 && (
            <View style={styles.section}>
              <View style={styles.eventTypeDisplay}>
                <View style={styles.eventTypeIconWrap}>
                  <Ionicons name={EVENT_ICONS[eventType] || 'calendar'} size={24} color={colors.primary} />
                </View>
                <Text style={styles.eventTypeLabel}>{getEventLabel(eventType)}</Text>
              </View>

              <TouchableOpacity style={styles.inputWrap} onPress={() => setShowDatePicker(true)}>
                <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
                <Text style={[styles.input, { paddingVertical: 16, color: date ? colors.text : colors.textSecondary }]}>
                  {date || 'Select Date'}
                </Text>
              </TouchableOpacity>

              <View style={styles.inputWrap}>
                <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="Location"
                  placeholderTextColor={colors.textSecondary}
                  value={location}
                  onChangeText={setLocation}
                />
              </View>

              <View style={styles.inputWrap}>
                <Ionicons name="people-outline" size={20} color={colors.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="Guest count"
                  placeholderTextColor={colors.textSecondary}
                  value={guestCount}
                  onChangeText={setGuestCount}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputWrap}>
                <Ionicons name="cash-outline" size={20} color={colors.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="Budget (₹)"
                  placeholderTextColor={colors.textSecondary}
                  value={budget}
                  onChangeText={setBudget}
                  keyboardType="numeric"
                />
              </View>

              <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(2)}>
                <Text style={styles.nextBtnText}>Next</Text>
                <Ionicons name="arrow-forward" size={20} color={colors.surface} />
              </TouchableOpacity>
            </View>
          )}

          {/* Step 2: Select Services */}
          {step === 2 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Categories</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map(({ key, icon, label }) => {
                  const isSelected = selectedCategories.includes(key);
                  return (
                    <TouchableOpacity
                      key={key}
                      style={[styles.categoryCard, isSelected && styles.categoryCardSelected]}
                      onPress={() => toggleCategory(key)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={icon}
                        size={28}
                        color={isSelected ? colors.primary : colors.textSecondary}
                      />
                      <Text style={[styles.categoryCardLabel, isSelected && styles.categoryCardLabelSelected]}>
                        {label}
                      </Text>
                      {isSelected && (
                        <View style={styles.categoryCheckOverlay}>
                          <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={styles.getSuggestionsBtn}
                onPress={handleGetSuggestions}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.surface} size="small" />
                ) : (
                  <>
                    <Ionicons name="sparkles" size={20} color={colors.surface} />
                    <Text style={styles.getSuggestionsText}>Get Suggestions</Text>
                  </>
                )}
              </TouchableOpacity>

              {!suggestions && (
                <TouchableOpacity style={styles.backStepBtnFull} onPress={() => setStep(1)}>
                  <Ionicons name="arrow-back" size={20} color={colors.primary} />
                  <Text style={styles.backStepText}>Back</Text>
                </TouchableOpacity>
              )}

              {suggestions && (
                <View style={styles.resultsSection}>
                  {Object.entries(suggestions.suggestions || {}).map(([category, services]) => (
                    <View key={category} style={styles.categoryGroup}>
                      <Text style={styles.categoryGroupTitle}>{getCategoryLabel(category)}</Text>
                      <View style={styles.serviceGrid}>
                        {(services || []).map((service, idx) => {
                          const isSelected = (selectedServices[category] || []).some(
                            (s) => s._id === service._id
                          );
                          return (
                            <View key={service._id} style={styles.serviceGridItem}>
                              <ServiceCompactCard
                                service={service}
                                index={idx}
                                selected={isSelected}
                                onPress={() => toggleServiceSelection(category, service)}
                              />
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  ))}
                  <View style={styles.stepButtons}>
                    <TouchableOpacity style={styles.backStepBtn} onPress={() => setStep(1)}>
                      <Ionicons name="arrow-back" size={20} color={colors.primary} />
                      <Text style={styles.backStepText}>Back</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.nextStepBtn, allSelected.length === 0 && styles.nextStepBtnDisabled]}
                      onPress={() => setStep(3)}
                      disabled={allSelected.length === 0}
                    >
                      <Text style={styles.nextStepText}>Next</Text>
                      <Ionicons name="arrow-forward" size={20} color={colors.surface} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Step 3: Review & Confirm */}
          {step === 3 && (
            <View style={styles.section}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Event Summary</Text>
                <View style={styles.summaryRow}>
                  <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
                  <Text style={styles.summaryText}>
                    {getEventLabel(eventType)} • {date || '—'}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Ionicons name="location-outline" size={18} color={colors.textSecondary} />
                  <Text style={styles.summaryText}>{location || '—'}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Ionicons name="people-outline" size={18} color={colors.textSecondary} />
                  <Text style={styles.summaryText}>{guestCount || '—'} guests</Text>
                </View>
              </View>

              <View style={styles.selectedServicesCard}>
                <Text style={styles.selectedTitle}>Selected Services</Text>
                {allSelected.map((s) => (
                  <View key={s._id} style={styles.selectedServiceRow}>
                    <Text style={styles.selectedServiceName}>{s.name}</Text>
                    <Text style={styles.selectedServicePrice}>{formatPrice(s.basePrice)}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.priceBreakdown}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Subtotal</Text>
                  <Text style={styles.priceValue}>{formatPrice(subtotal)}</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>GST 18%</Text>
                  <Text style={styles.priceValue}>{formatPrice(gst)}</Text>
                </View>
                <View style={[styles.priceRow, styles.priceRowTotal]}>
                  <Text style={styles.priceLabelTotal}>Total</Text>
                  <Text style={styles.priceValueTotal}>{formatPrice(total)}</Text>
                </View>
              </View>

              <TextInput
                style={styles.requirementsInput}
                placeholder="Special requirements (optional)"
                placeholderTextColor={colors.textSecondary}
                value={specialRequirements}
                onChangeText={setSpecialRequirements}
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmBooking}>
                <Text style={styles.confirmBtnText}>Confirm Booking</Text>
                <Ionicons name="checkmark-circle" size={22} color={colors.surface} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.backStepBtnFull} onPress={() => setStep(2)}>
                <Ionicons name="arrow-back" size={20} color={colors.primary} />
                <Text style={styles.backStepText}>Back</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  backBtn: {
    padding: spacing.sm,
    marginRight: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
  },
  headerTitle: { ...typography.h3, color: colors.text, flex: 1, letterSpacing: 0.3 },
  flex: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xxl },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepItem: { alignItems: 'center' },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: { backgroundColor: colors.primary },
  stepNum: { ...typography.label, color: colors.textSecondary, fontWeight: '600' },
  stepNumActive: { ...typography.label, color: colors.surface, fontWeight: '600' },
  stepLabel: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  stepLabelActive: { ...typography.caption, color: colors.primary, fontWeight: '600', marginTop: spacing.xs },
  stepLine: {
    width: 28,
    height: 2,
    backgroundColor: colors.borderLight,
    marginHorizontal: spacing.xs,
  },
  stepLineActive: { backgroundColor: colors.primary },
  section: { marginTop: spacing.lg },
  sectionTitle: { ...typography.h4, color: colors.text, marginBottom: spacing.md, fontWeight: '600' },
  eventTypeDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '15',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  eventTypeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary + '25',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventTypeLabel: { ...typography.h4, color: colors.primary, fontWeight: '600' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadows.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.md,
    paddingLeft: spacing.sm,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  nextBtnText: { ...typography.button, color: colors.surface },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  categoryCard: {
    width: (width - spacing.lg * 2 - spacing.md) / 2,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.sm,
    position: 'relative',
  },
  categoryCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '08',
  },
  categoryCardLabel: { ...typography.label, color: colors.text, marginTop: spacing.xs },
  categoryCardLabelSelected: { color: colors.primary, fontWeight: '600' },
  categoryCheckOverlay: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  getSuggestionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  getSuggestionsText: { ...typography.button, color: colors.surface },
  resultsSection: { marginTop: spacing.md },
  categoryGroup: { marginBottom: spacing.xl },
  categoryGroupTitle: { ...typography.h4, color: colors.text, marginBottom: spacing.md, fontWeight: '600' },
  serviceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  serviceGridItem: { width: CARD_WIDTH },
  serviceCompactCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadows.sm,
  },
  serviceCompactCardSelected: { borderColor: colors.primary },
  serviceCompactCheck: { position: 'absolute', top: spacing.sm, right: spacing.sm, zIndex: 1 },
  serviceCompactImage: { width: '100%', height: 80, backgroundColor: colors.borderLight },
  serviceCompactContent: { padding: spacing.sm },
  serviceCompactName: { ...typography.label, color: colors.text },
  serviceCompactMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  serviceCompactRating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  serviceCompactRatingText: { ...typography.caption, color: colors.text },
  serviceCompactPrice: { ...typography.label, color: colors.primary, fontWeight: '600' },
  stepButtons: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  backStepBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.primary,
    gap: spacing.sm,
  },
  backStepText: { ...typography.button, color: colors.primary },
  nextStepBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary,
    gap: spacing.sm,
  },
  nextStepBtnDisabled: { opacity: 0.6 },
  nextStepText: { ...typography.button, color: colors.surface },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: { ...typography.h4, color: colors.text, marginBottom: spacing.md, fontWeight: '600' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  summaryText: { ...typography.body, color: colors.text },
  selectedServicesCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedTitle: { ...typography.h4, color: colors.text, marginBottom: spacing.md, fontWeight: '600' },
  selectedServiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  selectedServiceName: { ...typography.body, color: colors.text, flex: 1 },
  selectedServicePrice: { ...typography.label, color: colors.primary, fontWeight: '600' },
  priceBreakdown: {
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  priceRowTotal: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.primary + '40',
  },
  priceLabel: { ...typography.body, color: colors.textSecondary },
  priceValue: { ...typography.body, color: colors.text },
  priceLabelTotal: { ...typography.h4, color: colors.text },
  priceValueTotal: { ...typography.h4, color: colors.primary, fontWeight: '700' },
  requirementsInput: {
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  confirmBtnText: { ...typography.button, color: colors.surface },
  backStepBtnFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  datePickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  datePickerModal: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    width: '85%',
    maxHeight: '70%',
  },
  datePickerTitle: {
    ...typography.h3,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  datePickerScroll: { maxHeight: 350 },
  dateOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xs,
  },
  dateOptionSelected: { backgroundColor: colors.primary },
  dateOptionDay: { ...typography.label, color: colors.textSecondary, width: 40 },
  dateOptionText: { ...typography.body, color: colors.text, flex: 1 },
  dateOptionTextSelected: { color: colors.surface },
  datePickerClose: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  datePickerCloseText: { ...typography.button, color: colors.primary },
});
