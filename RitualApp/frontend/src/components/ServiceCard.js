import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing, shadows } from '../theme';
import { formatPrice, getCategoryLabel } from '../utils/helpers';
import { getCategoryImage } from '../utils/images';

export default function ServiceCard({ service, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: service.images?.[0] || getCategoryImage(service.category, 0) }}
          style={styles.image}
        />
        {service.isFeatured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>Featured</Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.categoryRow}>
          <Text style={styles.category}>{getCategoryLabel(service.category)}</Text>
        </View>
        <Text style={styles.name} numberOfLines={1}>{service.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{service.description}</Text>
        <View style={styles.footer}>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={colors.star} />
            <Text style={styles.rating}>{service.rating?.toFixed(1) || '0.0'}</Text>
            <Text style={styles.reviews}>({service.reviewCount || 0})</Text>
          </View>
          <Text style={styles.price}>
            {formatPrice(service.basePrice)}
            <Text style={styles.priceUnit}> /{service.priceUnit?.replace('per_', '') || 'event'}</Text>
          </Text>
        </View>
        {service.provider?.name && (
          <Text style={styles.provider}>by {service.provider.name}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.md,
  },
  imageContainer: { height: 160, backgroundColor: colors.borderLight },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholder: {
    width: '100%', height: '100%',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.borderLight,
  },
  featuredBadge: {
    position: 'absolute', top: spacing.sm, left: spacing.sm,
    backgroundColor: colors.accent, paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: borderRadius.sm,
  },
  featuredText: { ...typography.caption, color: '#FFF', fontWeight: '600' },
  content: { padding: spacing.md },
  categoryRow: { flexDirection: 'row', marginBottom: spacing.xs },
  category: {
    ...typography.caption, color: colors.primary, fontWeight: '600',
    backgroundColor: colors.primaryLight + '20', paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: borderRadius.sm, overflow: 'hidden',
  },
  name: { ...typography.h4, color: colors.text, marginBottom: spacing.xs },
  description: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { ...typography.bodySmall, fontWeight: '600', color: colors.text },
  reviews: { ...typography.caption, color: colors.textLight },
  price: { ...typography.h4, color: colors.primary },
  priceUnit: { ...typography.caption, color: colors.textSecondary, fontWeight: '400' },
  provider: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
});
