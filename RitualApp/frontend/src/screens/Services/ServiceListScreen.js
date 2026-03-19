import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Dimensions,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { getCategoryImage } from '../../utils/images';
import { serviceAPI } from '../../services/api';
import { formatPrice, getCategoryLabel } from '../../utils/helpers';
import EmptyState from '../../components/EmptyState';

const { width } = Dimensions.get('window');
const CARD_GAP = spacing.md;
const CARD_WIDTH = (width - spacing.lg * 2 - CARD_GAP) / 2;

const CATEGORIES = [
  'All',
  'Pandit',
  'Catering',
  'Photography',
  'Videography',
  'Venue',
  'Decoration',
  'Clothing',
  'Transport',
  'Cleaning',
  'Online Puja',
];

const SORT_OPTIONS = [
  { label: 'Relevance', value: '' },
  { label: 'Price ↑', value: 'price_asc' },
  { label: 'Price ↓', value: 'price_desc' },
  { label: 'Rating', value: 'rating' },
];

function ServiceCardGrid({ service, index, onPress }) {
  const imageUri = service?.images?.[0] || getCategoryImage(service?.category, index);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.cardImageWrap}>
        <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="cover" />
        <View style={styles.cardGradient} />
        <View style={styles.categoryTag}>
          <Text style={styles.categoryTagText} numberOfLines={1}>
            {getCategoryLabel(service.category)}
          </Text>
        </View>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardName} numberOfLines={2}>{service.name}</Text>
        <View style={styles.cardRating}>
          <Ionicons name="star" size={12} color={colors.star} />
          <Text style={styles.cardRatingText}>{service.rating?.toFixed(1) || '0.0'}</Text>
        </View>
        <Text style={styles.cardPrice}>{formatPrice(service.basePrice)}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function ServiceListScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const initialCategory = route.params?.category || '';
  const initialSearch = route.params?.search ?? '';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory || 'All');
  const [sort, setSort] = useState('');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const categoryApiValue = category === 'All' ? '' : category.toLowerCase().replace(/ /g, '_');

  const fetchServices = useCallback(
    async (pageNum = 1, append = false) => {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      try {
        const params = {
          page: pageNum,
          limit: 20,
          ...(search && { search }),
          ...(categoryApiValue && { category: categoryApiValue }),
          ...(sort && { sort }),
        };
        const res = await serviceAPI.getAll(params);
        const list =
          res?.data?.services ||
          res?.services ||
          (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);

        if (append) {
          setServices((prev) => [...prev, ...list]);
        } else {
          setServices(list);
        }
        setHasMore(list.length >= 20);
      } catch {
        if (!append) setServices([]);
        setHasMore(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [search, categoryApiValue, sort]
  );

  useEffect(() => {
    setPage(1);
    fetchServices(1, false);
  }, [search, categoryApiValue, sort]);

  useEffect(() => {
    if (initialSearch !== undefined) setSearch(initialSearch);
    if (initialCategory !== undefined) {
      const display = initialCategory === 'All' || !initialCategory
        ? 'All'
        : getCategoryLabel(initialCategory) || initialCategory;
      setCategory(display);
    }
  }, [initialSearch, initialCategory]);

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchServices(nextPage, true);
    }
  };

  const handleSearchSubmit = () => {
    setPage(1);
    fetchServices(1, false);
  };

  const renderService = ({ item, index }) => (
    <View style={styles.cardWrapper}>
      <ServiceCardGrid
        service={item}
        index={index}
        onPress={() => navigation.navigate('ServiceDetail', { serviceId: item._id })}
      />
    </View>
  );

  const renderFooter = () =>
    loadingMore ? (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.footerLoaderText}>Loading more...</Text>
      </View>
    ) : null;

  const renderEmpty = () =>
    !loading ? (
      <View style={styles.emptyWrap}>
        <EmptyState
          icon="search-outline"
          title="No services found"
          message="Try adjusting your search or filters to discover what you need"
        />
      </View>
    ) : null;

  if (loading && services.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Services</Text>
          <TouchableOpacity style={styles.filterBtn}>
            <Ionicons name="filter" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading services...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Services</Text>
        <TouchableOpacity style={styles.filterBtn} activeOpacity={0.8}>
          <Ionicons name="filter" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search services..."
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
        />
      </View>

      {/* Category Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.chipsWrap}
      >
        {CATEGORIES.map((cat) => {
          const isActive = (cat === 'All' && (category === 'All' || !category)) || category === cat;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => setCategory(cat)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Sort Row */}
      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Sort by:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortPills}>
          {SORT_OPTIONS.map((opt) => {
            const isActive = sort === opt.value;
            return (
              <TouchableOpacity
                key={opt.value || 'default'}
                style={[styles.sortPill, isActive && styles.sortPillActive]}
                onPress={() => setSort(opt.value)}
                activeOpacity={0.8}
              >
                <Text style={[styles.sortPillText, isActive && styles.sortPillTextActive]}>{opt.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Grid List */}
      <FlatList
        data={services}
        renderItem={renderService}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.listContent, services.length === 0 && styles.listContentEmpty]}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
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
    paddingTop: spacing.lg,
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
  filterBtn: {
    padding: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  chipsWrap: {
    maxHeight: 52,
    marginTop: spacing.md,
  },
  chipsScroll: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadows.sm,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.label,
    color: colors.text,
  },
  chipTextActive: {
    ...typography.label,
    color: colors.surface,
    fontWeight: '600',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
  },
  sortLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginRight: spacing.sm,
    fontWeight: '500',
  },
  sortPills: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sortPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  sortPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortPillText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
  },
  sortPillTextActive: {
    ...typography.caption,
    color: colors.surface,
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: CARD_GAP,
  },
  cardWrapper: {
    width: CARD_WIDTH,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  cardImageWrap: {
    height: 120,
    backgroundColor: colors.borderLight,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  categoryTag: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
    maxWidth: CARD_WIDTH - spacing.sm * 2,
  },
  categoryTagText: {
    ...typography.caption,
    color: colors.surface,
    fontWeight: '600',
    fontSize: 10,
  },
  cardContent: {
    padding: spacing.md,
  },
  cardName: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  cardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.xs,
  },
  cardRatingText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  cardPrice: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '700',
  },
  footerLoader: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  footerLoaderText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyWrap: {
    flex: 1,
    minHeight: 300,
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
});
