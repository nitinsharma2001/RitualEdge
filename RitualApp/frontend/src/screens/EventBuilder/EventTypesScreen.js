import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { eventAPI } from '../../services/api';
import { getEventLabel } from '../../utils/helpers';

const { width } = Dimensions.get('window');
const CARD_GAP = spacing.md;
const CARD_WIDTH = (width - spacing.lg * 2 - CARD_GAP) / 2;

const EVENT_CONFIG = {
  wedding: { icon: 'heart', color: '#E91E63' },
  puja: { icon: 'flame', color: '#FF6B35' },
  havan: { icon: 'bonfire', color: '#F59E0B' },
  mundan: { icon: 'happy', color: '#9C27B0' },
  engagement: { icon: 'diamond', color: '#3F51B5' },
  birthday: { icon: 'gift', color: '#4CAF50' },
  anniversary: { icon: 'ribbon', color: '#00BCD4' },
  housewarming: { icon: 'home', color: '#795548' },
  naming_ceremony: { icon: 'happy', color: '#607D8B' },
  thread_ceremony: { icon: 'ribbon', color: '#F44336' },
  funeral: { icon: 'flower', color: '#78716C' },
  corporate_event: { icon: 'briefcase', color: '#2196F3' },
  other: { icon: 'ellipsis-horizontal', color: '#9E9E9E' },
};

const EVENT_TYPES = Object.keys(EVENT_CONFIG);

function EventTypeCard({ item, onPress }) {
  const config = EVENT_CONFIG[item.type] || EVENT_CONFIG.other;
  const icon = config.icon;
  const color = config.color;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item.type)} activeOpacity={0.9}>
      <View style={[styles.iconCircle, { backgroundColor: color + '25' }]}>
        <Ionicons name={icon} size={36} color={color} />
      </View>
      <Text style={styles.cardLabel}>{getEventLabel(item.type)}</Text>
      <Text style={styles.cardSubtitle}>
        {item.packageCount ?? 0} package{(item.packageCount ?? 0) !== 1 ? 's' : ''}
      </Text>
    </TouchableOpacity>
  );
}

export default function EventTypesScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [eventTypes, setEventTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadEventTypes();
  }, []);

  const loadEventTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await eventAPI.getTypes();
      const types = res?.data || [];
      const typeMap = {};
      types.forEach((t) => {
        typeMap[t.type] = t.packageCount ?? 0;
      });
      const merged = EVENT_TYPES.map((type) => ({
        type,
        packageCount: typeMap[type] ?? 0,
      }));
      setEventTypes(merged);
    } catch (err) {
      setError(err.message);
      setEventTypes(EVENT_TYPES.map((type) => ({ type, packageCount: 0 })));
    } finally {
      setLoading(false);
    }
  };

  const handleEventTypePress = (eventType) => {
    navigation.navigate('EventBuilder', { eventType });
  };

  const renderItem = ({ item }) => (
    <View style={styles.cardWrapper}>
      <EventTypeCard item={item} onPress={handleEventTypePress} />
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Choose Your Event</Text>
        </View>
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading event types...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose Your Event</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning-outline" size={20} color={colors.warning} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>What are you planning?</Text>
        <Text style={styles.heroSubtitle}>Select an event type to explore packages</Text>
      </View>

      <FlatList
        data={eventTypes}
        keyExtractor={(item) => item.type}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warning + '20',
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.warning + '40',
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.text,
    flex: 1,
  },
  heroSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
    ...shadows.sm,
  },
  heroTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
    letterSpacing: 0.2,
  },
  heroSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: CARD_GAP,
  },
  cardWrapper: {
    width: CARD_WIDTH,
  },
  card: {
    height: 130,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  cardLabel: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
