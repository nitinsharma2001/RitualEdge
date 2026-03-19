import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { getEventImage, getCategoryImage } from '../../utils/images';
import { eventAPI } from '../../services/api';
import { formatPrice, getCategoryLabel } from '../../utils/helpers';

const { width } = Dimensions.get('window');

const CATEGORY_ICONS = {
  pandit: 'book-outline',
  catering: 'restaurant-outline',
  photography: 'camera-outline',
  videography: 'videocam-outline',
  venue: 'business-outline',
  decoration: 'flower-outline',
};

const TIER_CONFIG = {
  basic: { label: 'Basic', color: '#6B7280', bg: '#6B728020' },
  standard: { label: 'Standard', color: colors.primary, bg: colors.primary + '25' },
  premium: { label: 'Premium', color: '#D4AF37', bg: '#D4AF3725' },
};

function SuggestedServiceCard({ service, index, onPress }) {
  const imageUri = service?.images?.[0] || getCategoryImage(service?.category, index);
  return (
    <TouchableOpacity style={styles.suggestedCard} onPress={onPress} activeOpacity={0.9}>
      <Image source={{ uri: imageUri }} style={styles.suggestedImage} resizeMode="cover" />
      <View style={styles.suggestedContent}>
        <Text style={styles.suggestedName} numberOfLines={1}>
          {service.name}
        </Text>
        <View style={styles.suggestedMeta}>
          <Ionicons name="star" size={12} color={colors.star} />
          <Text style={styles.suggestedRating}>{service.rating?.toFixed(1) || '0.0'}</Text>
          <Text style={styles.suggestedPrice}>{formatPrice(service.basePrice)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function PackageDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { packageId } = route.params || {};
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (packageId) {
      loadPackageDetail();
    } else {
      setError('Package ID is required');
      setLoading(false);
    }
  }, [packageId]);

  const loadPackageDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await eventAPI.getPackageDetail(packageId);
      setPackageData(res?.data || null);
    } catch (err) {
      setError(err.message || 'Failed to load package');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomizeAndBook = () => {
    if (!packageData) return;
    const categories = (packageData.includedCategories || [])
      .map((c) => c.category)
      .filter(Boolean);
    navigation.navigate('EventBuilder', {
      eventType: packageData.eventType,
      categories: categories.length > 0 ? categories : undefined,
      budget: packageData.estimatedPriceRange?.max,
    });
  };

  const handleServicePress = (service) => {
    navigation.navigate('ServiceDetail', { serviceId: service._id });
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Package Detail</Text>
        </View>
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading package...</Text>
        </View>
      </View>
    );
  }

  if (error || !packageData) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Package Detail</Text>
        </View>
        <View style={styles.errorContainer}>
          <View style={styles.errorIconWrap}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          </View>
          <Text style={styles.errorTitle}>{error || 'Package not found'}</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={colors.surface} />
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const tier = (packageData.tier || 'standard').toLowerCase();
  const tierConfig = TIER_CONFIG[tier] || TIER_CONFIG.standard;
  const priceRange = packageData.estimatedPriceRange;
  const includedCategories = packageData.includedCategories || [];
  const suggestedServices = packageData.suggestedServices || [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Package Detail</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <View style={styles.heroWrap}>
          <Image
            source={{
              uri: packageData.image || getEventImage(packageData?.eventType),
            }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.packageName}>{packageData.name}</Text>
            <View style={[styles.tierBadge, { backgroundColor: tierConfig.bg }]}>
              <Text style={[styles.tierText, { color: tierConfig.color }]}>{tierConfig.label}</Text>
            </View>
          </View>

          {packageData.description && (
            <Text style={styles.description}>{packageData.description}</Text>
          )}

          {includedCategories.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What's Included</Text>
              {includedCategories.map((item, index) => (
                <View key={index} style={styles.includedRow}>
                  <View style={styles.includedIconWrap}>
                    <Ionicons
                      name={CATEGORY_ICONS[item.category] || 'ellipse-outline'}
                      size={22}
                      color={colors.primary}
                    />
                    {item.required && (
                      <View style={styles.requiredStar}>
                        <Ionicons name="star" size={10} color={colors.star} />
                      </View>
                    )}
                  </View>
                  <View style={styles.includedContent}>
                    <Text style={styles.includedName}>{getCategoryLabel(item.category)}</Text>
                    {item.description && (
                      <Text style={styles.includedDesc}>{item.description}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}

          {priceRange && (
            <View style={styles.priceSection}>
              <Text style={styles.priceLabel}>Price range</Text>
              <Text style={styles.priceValue}>
                {formatPrice(priceRange.min)} – {formatPrice(priceRange.max)}
              </Text>
            </View>
          )}

          {suggestedServices.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Suggested Services</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestedScroll}
              >
                {suggestedServices.map((service, index) => (
                  <SuggestedServiceCard
                    key={service._id}
                    service={service}
                    index={index}
                    onPress={() => handleServicePress(service)}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          <TouchableOpacity style={styles.bookBtn} onPress={handleCustomizeAndBook}>
            <Text style={styles.bookBtnText}>Customize & Book</Text>
            <Ionicons name="arrow-forward" size={22} color={colors.surface} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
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
  headerTitle: {
    ...typography.h3,
    color: colors.text,
    flex: 1,
    letterSpacing: 0.3,
  },
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorIconWrap: { marginBottom: spacing.md },
  errorTitle: {
    ...typography.h4,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
  },
  backButtonText: { ...typography.button, color: colors.surface },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl },
  heroWrap: {
    height: 220,
    backgroundColor: colors.borderLight,
  },
  heroImage: { width, height: 220 },
  content: { padding: spacing.lg },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  packageName: {
    ...typography.h2,
    color: colors.text,
    flex: 1,
    letterSpacing: 0.2,
  },
  tierBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  tierText: { ...typography.label, fontWeight: '700' },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  includedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  includedIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    position: 'relative',
  },
  requiredStar: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  includedContent: { flex: 1 },
  includedName: { ...typography.body, fontWeight: '600', color: colors.text },
  includedDesc: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  priceSection: {
    backgroundColor: colors.primary + '15',
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  priceLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  priceValue: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '700',
  },
  suggestedScroll: { paddingRight: spacing.lg, gap: spacing.md },
  suggestedCard: {
    width: 160,
    marginRight: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  suggestedImage: { width: '100%', height: 100, backgroundColor: colors.borderLight },
  suggestedContent: { padding: spacing.sm },
  suggestedName: { ...typography.label, color: colors.text },
  suggestedMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  suggestedRating: { ...typography.caption, color: colors.text },
  suggestedPrice: { ...typography.label, color: colors.primary, marginLeft: 'auto', fontWeight: '600' },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
    ...shadows.md,
  },
  bookBtnText: { ...typography.button, color: colors.surface },
});
