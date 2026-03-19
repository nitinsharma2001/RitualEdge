import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing, shadows } from '../theme';
import { getEventLabel } from '../utils/helpers';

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

const EVENT_COLORS = [
  '#FF6B35', '#E91E63', '#9C27B0', '#3F51B5',
  '#00BCD4', '#4CAF50', '#FF9800', '#795548',
  '#607D8B', '#F44336', '#2196F3', '#8BC34A', '#CDDC39',
];

export default function EventTypeCard({ eventType, index = 0, onPress }) {
  const icon = EVENT_ICONS[eventType] || 'help-circle';
  const color = EVENT_COLORS[index % EVENT_COLORS.length];

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(eventType)} activeOpacity={0.7}>
      <View style={[styles.iconWrapper, { backgroundColor: color }]}>
        <Ionicons name={icon} size={32} color="#FFF" />
      </View>
      <Text style={styles.label}>{getEventLabel(eventType)}</Text>
      <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  label: {
    ...typography.h4,
    color: colors.text,
    flex: 1,
  },
});
