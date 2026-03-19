import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { serviceAPI } from '../../services/api';
import { formatPrice, getCategoryLabel } from '../../utils/helpers';
import { getCategoryImage } from '../../utils/images';
import { spacing, borderRadius, shadows, typography } from '../../theme';

const TINT = '#0D9488';

export default function MyServicesScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchServices = useCallback(async () => {
    try {
      const res = await serviceAPI.getMine();
      const data = res?.data || res?.services || (Array.isArray(res) ? res : []);
      setServices(data);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchServices();
    setRefreshing(false);
  }, [fetchServices]);

  const handleDelete = (id, name) => {
    Alert.alert('Delete Service', `Are you sure you want to delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await serviceAPI.delete(id);
            setServices((prev) => prev.filter((s) => s._id !== id));
          } catch (err) {
            Alert.alert('Error', err?.message || 'Failed to delete service');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const img = item.images?.[0] || getCategoryImage(item.category);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('ServiceDetail', { serviceId: item._id })}
        activeOpacity={0.7}
      >
        <Image source={{ uri: img }} style={styles.cardImage} />
        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>{getCategoryLabel(item.category)}</Text>
            </View>
            <Text style={styles.cardPrice}>{formatPrice(item.basePrice)}</Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
          <View style={styles.cardMeta}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={styles.cardRating}>{(item.rating || 0).toFixed(1)}</Text>
            <Text style={styles.cardReviews}>({item.reviewCount || 0} reviews)</Text>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('AddEditService', { service: item })}
            >
              <Ionicons name="create-outline" size={18} color={TINT} />
              <Text style={[styles.actionText, { color: TINT }]}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item._id, item.name)}
            >
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
              <Text style={[styles.actionText, { color: '#EF4444' }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Services</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddEditService')}
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Add New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={services}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={TINT} />}
        ListEmptyComponent={
          !loading && (
            <View style={styles.empty}>
              <Ionicons name="briefcase-outline" size={64} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No Services Yet</Text>
              <Text style={styles.emptyText}>Add your first service to start receiving bookings</Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('AddEditService')}
              >
                <Text style={styles.emptyBtnText}>Add Service</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDFA' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#0D9488', paddingTop: 55, paddingBottom: 18, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerTitle: { ...typography.h2, color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  list: { padding: spacing.lg, paddingBottom: 30 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.lg, marginBottom: 16,
    overflow: 'hidden', ...shadows.md,
  },
  cardImage: { width: '100%', height: 160 },
  cardBody: { padding: spacing.md },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  catBadge: { backgroundColor: '#CCFBF1', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  catBadgeText: { color: '#0D9488', fontSize: 12, fontWeight: '600' },
  cardPrice: { ...typography.h4, color: '#0D9488', fontWeight: '700' },
  cardTitle: { ...typography.h4, fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 4 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  cardRating: { fontWeight: '600', color: '#1A1A2E', fontSize: 13 },
  cardReviews: { color: '#9CA3AF', fontSize: 13 },
  cardActions: { flexDirection: 'row', gap: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 10 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { ...typography.h3, color: '#1A1A2E', marginTop: 16 },
  emptyText: { ...typography.body, color: '#9CA3AF', marginTop: 8, textAlign: 'center' },
  emptyBtn: {
    backgroundColor: '#0D9488', paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: borderRadius.md, marginTop: 20,
  },
  emptyBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
