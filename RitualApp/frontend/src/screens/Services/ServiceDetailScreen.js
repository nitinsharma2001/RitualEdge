import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  Share,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { getCategoryImage } from '../../utils/images';
import { serviceAPI, reviewAPI } from '../../services/api';
import { formatPrice, getCategoryLabel } from '../../utils/helpers';
import LoadingScreen from '../../components/LoadingScreen';

const { width } = Dimensions.get('window');
const HERO_HEIGHT = 280;

export default function ServiceDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const serviceId = route.params?.serviceId;

  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    if (!serviceId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [serviceRes, reviewsRes] = await Promise.all([
          serviceAPI.getById(serviceId),
          reviewAPI.getByService(serviceId, { limit: 3 }).catch(() => []),
        ]);

        const svc = serviceRes?.data || serviceRes;
        const revs =
          reviewsRes?.data?.reviews ||
          reviewsRes?.reviews ||
          (Array.isArray(reviewsRes?.data) ? reviewsRes.data : Array.isArray(reviewsRes) ? reviewsRes : []);

        setService(svc);
        setReviews(revs);
      } catch {
        setService(null);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [serviceId]);

  const heroImage = service?.images?.[0] || getCategoryImage(service?.category, 0);
  const features = service?.features || [];
  const serviceAreas = service?.serviceAreas || service?.areas || [];

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = String(name).trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0][0].toUpperCase();
  };

  if (loading) {
    return <LoadingScreen message="Loading service..." />;
  }

  if (!service) {
    return (
      <View style={[styles.errorContainer, { paddingTop: insets.top }]}>
        <View style={styles.errorIconWrap}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.textSecondary} />
        </View>
        <Text style={styles.errorTitle}>Service not found</Text>
        <Text style={styles.errorMessage}>The service you're looking for may have been removed.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={colors.surface} />
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: heroImage }} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroGradient} />
          <View style={styles.heroOverlay}>
            <TouchableOpacity style={styles.heroBack} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={colors.surface} />
            </TouchableOpacity>
            <View style={styles.heroRight}>
              <TouchableOpacity
                style={styles.heroIconBtn}
                onPress={async () => {
                  try {
                    await Share.share({ message: `Check out ${service.name} on RitualEdge! Price: ₹${service.basePrice}` });
                  } catch {}
                }}
              >
                <Ionicons name="share-social-outline" size={22} color={colors.surface} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.heroIconBtn}
                onPress={() => setFavorited(!favorited)}
              >
                <Ionicons
                  name={favorited ? 'heart' : 'heart-outline'}
                  size={22}
                  color={favorited ? colors.error : colors.surface}
                />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.priceBadge}>
            <Text style={styles.priceBadgeText}>
              {formatPrice(service.basePrice)}
              <Text style={styles.priceBadgeUnit}> /{service.priceUnit?.replace('per_', '') || 'event'}</Text>
            </Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{service.name}</Text>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{getCategoryLabel(service.category)}</Text>
            </View>
          </View>

          <View style={styles.ratingRow}>
            <View style={styles.ratingStars}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Ionicons
                  key={s}
                  name={s <= Math.round(service.rating || 0) ? 'star' : 'star-outline'}
                  size={18}
                  color={colors.star}
                />
              ))}
            </View>
            <Text style={styles.ratingNum}>{service.rating?.toFixed(1) || '0.0'}</Text>
            <Text style={styles.reviewCount}>({service.reviewCount || 0} reviews)</Text>
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {service.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About this Service</Text>
              <Text style={styles.description}>{service.description}</Text>
            </View>
          )}

          {features.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What's Included</Text>
              <View style={styles.featuresGrid}>
                {features.map((feat, i) => (
                  <View key={i} style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                    <Text style={styles.featureText} numberOfLines={2}>
                      {typeof feat === 'string' ? feat : feat.name || feat.text}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {serviceAreas.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Available in</Text>
              <View style={styles.locationChips}>
                {serviceAreas.map((area, i) => (
                  <View key={i} style={styles.locationChip}>
                    <Ionicons name="location-outline" size={14} color={colors.primary} />
                    <Text style={styles.locationChipText}>
                      {typeof area === 'string' ? area : area.name || area}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {service.provider && (
            <View style={styles.providerCard}>
              <View style={styles.providerRow}>
                <View style={styles.providerAvatar}>
                  <Text style={styles.providerInitial}>{getInitials(service.provider.name)}</Text>
                </View>
                <View style={styles.providerInfo}>
                  <Text style={styles.providerName}>{service.provider.name || 'Provider'}</Text>
                  <View style={styles.providerMeta}>
                    {service.provider.rating && (
                      <View style={styles.providerRating}>
                        <Ionicons name="star" size={14} color={colors.star} />
                        <Text style={styles.providerRatingText}>{service.provider.rating?.toFixed(1)}</Text>
                      </View>
                    )}
                    {service.provider.experience && (
                      <Text style={styles.providerExp}>{service.provider.experience} years exp</Text>
                    )}
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.viewProfileBtn}
                  onPress={() => {
                    Alert.alert(service.provider.name, `Business: ${service.provider.businessName || service.provider.name}\nExperience: ${service.provider.experience || 0} years\nRating: ${service.provider.rating?.toFixed(1) || 'N/A'}`);
                  }}
                >
                  <Text style={styles.viewProfileText}>View Profile</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {reviews.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customer Reviews</Text>
              {reviews.map((rev) => (
                <View key={rev._id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewAvatar}>
                      <Text style={styles.reviewInitial}>
                        {getInitials(rev.user?.name || rev.author)}
                      </Text>
                    </View>
                    <View style={styles.reviewMeta}>
                      <View style={styles.reviewStars}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Ionicons
                            key={s}
                            name={s <= (rev.rating || 0) ? 'star' : 'star-outline'}
                            size={14}
                            color={colors.star}
                          />
                        ))}
                      </View>
                      <Text style={styles.reviewAuthor}>
                        {rev.user?.name || rev.author || 'Anonymous'}
                      </Text>
                    </View>
                    <Text style={styles.reviewDate}>
                      {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-IN') : ''}
                    </Text>
                  </View>
                  <Text style={styles.reviewText}>{rev.comment || rev.text}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.md }]}>
        <TouchableOpacity
          style={styles.checkAvailBtn}
          onPress={() => {
            const areas = service?.serviceAreas?.join(', ') || 'All areas';
            Alert.alert('Availability', `${service.name} is available in: ${areas}\n\nContact provider to confirm your date.`);
          }}
        >
          <Text style={styles.checkAvailText}>Check Availability</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => navigation.navigate('EventBuilder', { serviceId: service._id })}
        >
          <Text style={styles.bookBtnText}>Book Now</Text>
          <Ionicons name="arrow-forward" size={20} color={colors.surface} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 120 },
  heroWrap: {
    height: HERO_HEIGHT,
    backgroundColor: colors.borderLight,
    position: 'relative',
  },
  heroImage: { width, height: HERO_HEIGHT },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.lg,
  },
  heroBack: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRight: { flexDirection: 'row', gap: spacing.sm },
  heroIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceBadge: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  priceBadgeText: { ...typography.h4, color: colors.surface, fontWeight: '700' },
  priceBadgeUnit: { ...typography.caption, color: 'rgba(255,255,255,0.9)', fontWeight: '400' },
  content: { padding: spacing.lg },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  name: { ...typography.h2, color: colors.text, flex: 1, letterSpacing: 0.2 },
  categoryBadge: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  categoryBadgeText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  ratingStars: { flexDirection: 'row', gap: 2 },
  ratingNum: { ...typography.body, fontWeight: '700', color: colors.text },
  reviewCount: { ...typography.caption, color: colors.textSecondary },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.success + '15',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  verifiedText: { ...typography.caption, color: colors.success, fontWeight: '600' },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    gap: spacing.sm,
  },
  featureText: { ...typography.bodySmall, color: colors.text, flex: 1 },
  locationChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  locationChipText: { ...typography.caption, color: colors.text },
  providerCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  providerRow: { flexDirection: 'row', alignItems: 'center' },
  providerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  providerInitial: { ...typography.h4, color: colors.primary, fontWeight: '700' },
  providerInfo: { flex: 1 },
  providerName: { ...typography.h4, color: colors.text },
  providerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.md,
  },
  providerRating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  providerRatingText: { ...typography.caption, color: colors.text },
  providerExp: { ...typography.caption, color: colors.textSecondary },
  viewProfileBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  viewProfileText: { ...typography.label, color: colors.primary, fontWeight: '600' },
  reviewCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  reviewInitial: { ...typography.label, color: colors.primary, fontWeight: '600' },
  reviewMeta: { flex: 1 },
  reviewStars: { flexDirection: 'row', gap: 2 },
  reviewAuthor: { ...typography.label, color: colors.text, marginTop: 2 },
  reviewDate: { ...typography.caption, color: colors.textSecondary },
  reviewText: { ...typography.bodySmall, color: colors.textSecondary, lineHeight: 20 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    ...shadows.lg,
    gap: spacing.md,
  },
  checkAvailBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  checkAvailText: { ...typography.button, color: colors.primary },
  bookBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  bookBtnText: { ...typography.button, color: colors.surface },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  errorIconWrap: { marginBottom: spacing.md },
  errorTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.sm },
  errorMessage: {
    ...typography.body,
    color: colors.textSecondary,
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
});
