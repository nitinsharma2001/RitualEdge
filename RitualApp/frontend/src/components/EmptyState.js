import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing } from '../theme';
import Button from './Button';

export default function EmptyState({ icon = 'folder-open-outline', title, message, actionLabel, onAction }) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={80} color={colors.borderLight} />
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} size="sm" style={styles.button} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  title: { ...typography.h3, color: colors.text, marginTop: spacing.md, textAlign: 'center' },
  message: {
    ...typography.body, color: colors.textSecondary,
    marginTop: spacing.sm, textAlign: 'center',
  },
  button: { marginTop: spacing.lg },
});
