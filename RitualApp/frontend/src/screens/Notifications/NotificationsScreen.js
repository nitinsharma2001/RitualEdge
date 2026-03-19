import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Pressable,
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
import { notificationAPI } from '../../services/api';
import Header from '../../components/Header';
import LoadingScreen from '../../components/LoadingScreen';

const timeAgo = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const now = new Date();
  const seconds = Math.floor((now - d) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getNotificationStyle = (type) => {
  const map = {
    booking: { icon: 'calendar-outline', color: colors.info },
    payment: { icon: 'card-outline', color: colors.success },
    review: { icon: 'star-outline', color: colors.star },
    system: { icon: 'information-circle-outline', color: '#8B5CF6' },
    promotion: { icon: 'megaphone-outline', color: colors.warning },
  };
  return map[type] || { icon: 'notifications-outline', color: colors.primary };
};

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationAPI.getAll();
      const data = res?.data || res;
      const list =
        data.notifications || data.data || (Array.isArray(data) ? data : []);
      setNotifications(list);
    } catch (err) {
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id || n.id === id ? { ...n, read: true } : n
        )
      );
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {}
  };

  const handleNotificationPress = (item) => {
    const id = item._id || item.id;
    if (!item.read) handleMarkRead(id);
    const data = item.data || {};
    if (data.bookingId) {
      navigation.navigate('Bookings', {
        screen: 'BookingDetail',
        params: { bookingId: data.bookingId },
      });
    } else if (data.serviceId) {
      navigation.navigate('Home', {
        screen: 'ServiceDetail',
        params: { serviceId: data.serviceId },
      });
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await notificationAPI.delete(item._id || item.id);
              setNotifications((prev) =>
                prev.filter((n) => (n._id || n.id) !== (item._id || item.id))
              );
            } catch {}
          },
        },
      ]
    );
  };

  const renderNotification = ({ item }) => {
    const style = getNotificationStyle(item.type);
    return (
      <Pressable
        style={[
          styles.card,
          !item.read && styles.cardUnread,
        ]}
        onPress={() => handleNotificationPress(item)}
        onLongPress={() => handleDelete(item)}
        delayLongPress={400}
      >
        <View style={[styles.iconWrap, { backgroundColor: style.color + '20' }]}>
          <Ionicons name={style.icon} size={24} color={style.color} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title || 'Notification'}
          </Text>
          <Text style={styles.message} numberOfLines={2}>
            {item.message || item.body || ''}
          </Text>
          <Text style={styles.time}>
            {timeAgo(item.createdAt || item.created_at)}
          </Text>
        </View>
        {!item.read && <View style={styles.unreadDot} />}
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconWrap}>
        <Ionicons name="notifications-outline" size={64} color={colors.textLight} />
      </View>
      <Text style={styles.emptyTitle}>No notifications yet</Text>
      <Text style={styles.emptyMessage}>You're all caught up!</Text>
    </View>
  );

  if (loading && notifications.length === 0) {
    return <LoadingScreen message="Loading notifications..." />;
  }

  return (
    <View style={styles.container}>
      <Header
        title="Notifications"
        onBack={() => navigation.goBack()}
        rightText="Mark All Read"
        onRightPress={handleMarkAllRead}
      />
      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item._id || item.id)}
        renderItem={renderNotification}
        contentContainerStyle={[
          styles.listContent,
          notifications.length === 0 && styles.listEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  listEmpty: {
    flexGrow: 1,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  cardUnread: {
    backgroundColor: colors.primary + '08',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  content: { flex: 1 },
  title: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  message: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  time: {
    ...typography.caption,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    alignSelf: 'center',
    marginLeft: spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIconWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.borderLight,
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
  },
});
