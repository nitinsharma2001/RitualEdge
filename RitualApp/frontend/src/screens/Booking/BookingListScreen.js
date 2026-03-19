import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
} from '../../theme';
import { bookingAPI } from '../../services/api';
import Header from '../../components/Header';
import BookingCard from '../../components/BookingCard';
import Button from '../../components/Button';
import LoadingScreen from '../../components/LoadingScreen';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const EMPTY_ICONS = {
  all: 'calendar-outline',
  pending: 'hourglass-outline',
  confirmed: 'checkmark-circle-outline',
  completed: 'trophy-outline',
  cancelled: 'close-circle-outline',
};

export default function BookingListScreen() {
  const navigation = useNavigation();
  const [status, setStatus] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchBookings = useCallback(
    async (pageNum = 1, append = false) => {
      try {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

        const params = { page: pageNum, limit: 10 };
        if (status !== 'all') params.status = status;

        const res = await bookingAPI.getMine(params);
        const data = res?.data || res;
        const list = data.bookings || data.data || (Array.isArray(data) ? data : []);

        if (append) {
          setBookings((prev) => [...prev, ...list]);
        } else {
          setBookings(list);
        }
        setHasMore(list.length >= 10);
      } catch (err) {
        setBookings([]);
        setHasMore(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [status]
  );

  useEffect(() => {
    setPage(1);
    fetchBookings(1);
  }, [status, fetchBookings]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(1);
    fetchBookings(1);
  }, [fetchBookings]);

  const onEndReached = useCallback(() => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchBookings(nextPage, true);
    }
  }, [page, hasMore, loadingMore, fetchBookings]);

  const handleBookingPress = (booking) => {
    navigation.navigate('BookingDetail', {
      bookingId: booking._id || booking.id,
    });
  };

  const handleBookEvent = () => {
    navigation.navigate('Events', { screen: 'EventTypes' });
  };

  const renderEmptyState = () => {
    const statusLabel = status === 'all' ? 'bookings' : `${status} bookings`;
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconWrap}>
          <Ionicons
            name={EMPTY_ICONS[status] || 'calendar-outline'}
            size={64}
            color={colors.textLight}
          />
        </View>
        <Text style={styles.emptyTitle}>No {statusLabel}</Text>
        <Text style={styles.emptyMessage}>
          {status === 'all'
            ? "You haven't made any bookings yet."
            : `You don't have any ${status} bookings.`}
        </Text>
        <Button
          title="Book your first event"
          onPress={handleBookEvent}
          style={styles.emptyButton}
        />
      </View>
    );
  };

  if (loading && bookings.length === 0) {
    return <LoadingScreen message="Loading bookings..." />;
  }

  return (
    <View style={styles.container}>
      <Header title="My Bookings" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsScroll}
        style={styles.tabsContainer}
      >
        {STATUS_TABS.map((tab) => {
          const isActive = status === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setStatus(tab.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <FlatList
        data={bookings}
        keyExtractor={(item) => String(item._id || item.id)}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            onPress={() => handleBookingPress(item)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          bookings.length === 0 && styles.listEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <Text style={styles.footerLoaderText}>Loading more...</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabsContainer: {
    maxHeight: 56,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  tabsScroll: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    paddingRight: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tab: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.borderLight,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  listEmpty: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  emptyIconWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyMessage: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  emptyButton: {
    minWidth: 200,
  },
  footerLoader: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  footerLoaderText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
