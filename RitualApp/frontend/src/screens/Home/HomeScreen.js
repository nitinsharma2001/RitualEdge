import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { BANNER_IMAGES, getServiceFallbackImage } from '../../utils/images';
import { useAuth } from '../../context/AuthContext';
import { serviceAPI, eventAPI, notificationAPI } from '../../services/api';
import ServiceCard from '../../components/ServiceCard';
import LoadingScreen from '../../components/LoadingScreen';

const { width: screenWidth } = Dimensions.get('window');
const BANNER_WIDTH = screenWidth - 48;
const BANNER_HEIGHT = 180;

const CATEGORIES = [
  { key: 'pandit', icon: 'book', color: '#FF6B35', label: 'Pandit' },
  { key: 'catering', icon: 'restaurant', color: '#10B981', label: 'Catering' },
  { key: 'photography', icon: 'camera', color: '#3B82F6', label: 'Photography' },
  { key: 'videography', icon: 'videocam', color: '#8B5CF6', label: 'Videography' },
  { key: 'venue', icon: 'business', color: '#F59E0B', label: 'Venue' },
  { key: 'decoration', icon: 'flower', color: '#D4AF37', label: 'Decoration' },
  { key: 'transport', icon: 'car', color: '#06B6D4', label: 'Transport' },
  { key: 'clothing', icon: 'shirt', color: '#6366F1', label: 'Clothing' },
  { key: 'cleaning', icon: 'sparkles', color: '#84CC16', label: 'Cleaning' },
  { key: 'online_puja', icon: 'laptop', color: '#A855F7', label: 'Online Puja' },
];

const BANNERS = BANNER_IMAGES;

const QUICK_BOOK_ITEMS = [
  { key: 'wedding', icon: 'heart', label: 'Wedding' },
  { key: 'puja', icon: 'flame', label: 'Puja' },
  { key: 'birthday', icon: 'gift', label: 'Birthday' },
  { key: 'havan', icon: 'bonfire', label: 'Havan' },
];

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'G';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [popularServices, setPopularServices] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const userName = user?.name || user?.firstName || 'Guest';

  const fetchData = useCallback(async () => {
    try {
      const [servicesRes, eventTypesRes, notifRes] = await Promise.all([
        serviceAPI.getAll({ sort: 'popular', limit: 6 }),
        eventAPI.getTypes().catch(() => ({ data: [] })),
        notificationAPI.getAll({ unreadOnly: true }).catch(() => ({ data: [] })),
      ]);
      const notifData = notifRes?.data || notifRes?.notifications || (Array.isArray(notifRes) ? notifRes : []);
      setUnreadCount(Array.isArray(notifData) ? notifData.length : 0);
      const services = servicesRes?.data || servicesRes?.services || (Array.isArray(servicesRes) ? servicesRes : []);
      const types = eventTypesRes?.data || eventTypesRes?.types || (Array.isArray(eventTypesRes) ? eventTypesRes : []);
      setPopularServices(services);
      setEventTypes(types);
    } catch (err) {
      setPopularServices([]);
      setEventTypes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const handleCategoryPress = (category) => {
    navigation.navigate('ServiceList', { category });
  };

  const handleQuickBookPress = (eventType) => {
    navigation.getParent()?.navigate?.('Events', {
      screen: 'EventBuilder',
      params: { eventType },
    });
  };

  const handleServicePress = (service) => {
    navigation.navigate('ServiceDetail', { serviceId: service._id });
  };

  const servicesWithImages = popularServices.map((s, i) => ({
    ...s,
    images: s.images?.length ? s.images : [getServiceFallbackImage(s, i)],
  }));

  if (loading) {
    return <LoadingScreen message="Loading..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Hello, {userName} 👋</Text>
            <Text style={styles.subtitle}>What event are you planning?</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={24} color={colors.text} />
              {unreadCount > 0 && <View style={styles.badgeDot} />}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.avatar}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.7}
            >
              <Text style={styles.avatarText}>{getInitials(userName)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation.navigate('ServiceList', { search: '' })}
          activeOpacity={0.7}
        >
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <Text style={styles.searchPlaceholder}>Search pandits, caterers, venues...</Text>
          <Ionicons name="options-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Featured Banner */}
        <FlatList
          data={BANNERS}
          horizontal
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bannerScroll}
          renderItem={({ item }) => (
            <View style={styles.bannerCard}>
              <Image source={{ uri: item.image }} style={styles.bannerImage} />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={styles.bannerGradient}
              />
              <Text style={styles.bannerTitle}>{item.title}</Text>
            </View>
          )}
        />

        {/* Browse Categories */}
        <Text style={styles.sectionTitle}>Browse Categories</Text>
        <View style={styles.categoriesGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={styles.categoryItem}
              onPress={() => handleCategoryPress(cat.key)}
              activeOpacity={0.7}
            >
              <View style={[styles.categoryCircle, { backgroundColor: cat.color + '25' }]}>
                <Ionicons name={cat.icon} size={26} color={cat.color} />
              </View>
              <Text style={styles.categoryLabel} numberOfLines={1}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Popular Services */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Services</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ServiceList', {})}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {servicesWithImages.length > 0 ? (
          servicesWithImages.map((service) => (
            <View key={service._id} style={styles.serviceCardWrapper}>
              <ServiceCard
                service={service}
                onPress={() => handleServicePress(service)}
              />
            </View>
          ))
        ) : (
          <View style={styles.emptyPopular}>
            <Ionicons name="grid-outline" size={48} color={colors.textLight} />
            <Text style={styles.emptyText}>No popular services yet</Text>
          </View>
        )}

        {/* Quick Book */}
        <Text style={styles.sectionTitle}>Quick Book</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickBookScroll}
        >
          {QUICK_BOOK_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={styles.quickBookCard}
              onPress={() => handleQuickBookPress(item.key)}
              activeOpacity={0.7}
            >
              <View style={styles.quickBookIcon}>
                <Ionicons name={item.icon} size={28} color={colors.primary} />
              </View>
              <Text style={styles.quickBookLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    ...typography.h2,
    fontSize: 24,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    padding: spacing.sm,
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  avatarText: {
    ...typography.h4,
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  searchPlaceholder: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
    flex: 1,
  },
  bannerScroll: {
    paddingBottom: spacing.xl,
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  bannerCard: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: spacing.md,
    ...shadows.md,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bannerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  bannerTitle: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
    ...typography.h3,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  seeAll: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.xl,
    justifyContent: 'space-between',
  },
  categoryItem: {
    width: (screenWidth - spacing.lg * 2 - spacing.md * 4) / 5,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  categoryCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  categoryLabel: {
    ...typography.caption,
    color: colors.text,
    textAlign: 'center',
    fontSize: 11,
  },
  serviceCardWrapper: {
    marginBottom: spacing.md,
  },
  emptyPopular: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  quickBookScroll: {
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  quickBookCard: {
    width: 88,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginRight: spacing.md,
    ...shadows.sm,
  },
  quickBookIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight + '30',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  quickBookLabel: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  bottomSpacer: {
    height: spacing.xl,
  },
});
