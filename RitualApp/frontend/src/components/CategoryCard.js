import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing, shadows } from '../theme';
import { getCategoryLabel } from '../utils/helpers';

const CATEGORY_ICONS = {
  pandit: 'book',
  catering: 'restaurant',
  photography: 'camera',
  videography: 'videocam',
  venue: 'business',
  hotel: 'bed',
  decoration: 'flower',
  clothing: 'shirt',
  tailoring: 'cut',
  event_supplies: 'cube',
  transport: 'car',
  logistics: 'cube',
  cleaning: 'sparkles',
  online_puja: 'laptop',
};

const CATEGORY_COLORS = {
  pandit: '#FF6B35',
  catering: '#10B981',
  photography: '#3B82F6',
  videography: '#8B5CF6',
  venue: '#F59E0B',
  hotel: '#EC4899',
  decoration: '#D4AF37',
  clothing: '#6366F1',
  tailoring: '#14B8A6',
  event_supplies: '#F97316',
  transport: '#06B6D4',
  logistics: '#78716C',
  cleaning: '#84CC16',
  online_puja: '#A855F7',
};

export default function CategoryCard({ category, onPress }) {
  const iconName = CATEGORY_ICONS[category] || 'help-circle';
  const color = CATEGORY_COLORS[category] || colors.primary;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(category)} activeOpacity={0.7}>
      <View style={[styles.iconWrapper, { backgroundColor: color + '15' }]}>
        <Ionicons name={iconName} size={28} color={color} />
      </View>
      <Text style={styles.label} numberOfLines={2}>
        {getCategoryLabel(category)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 85,
    alignItems: 'center',
    marginRight: spacing.md,
    marginBottom: spacing.sm,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    ...shadows.sm,
  },
  label: {
    ...typography.caption,
    color: colors.text,
    textAlign: 'center',
    fontWeight: '500',
  },
});
