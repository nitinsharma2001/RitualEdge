import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { serviceAPI } from '../../services/api';
import { getCategoryLabel } from '../../utils/helpers';
import { spacing, borderRadius, shadows, typography } from '../../theme';

const TINT = '#0D9488';

const CATEGORIES = [
  'pandit', 'catering', 'photography', 'videography', 'venue',
  'decoration', 'transport', 'cleaning', 'online_puja',
];

export default function AddEditServiceScreen({ navigation, route }) {
  const existing = route?.params?.service;
  const isEdit = !!existing;

  const [name, setName] = useState(existing?.name || '');
  const [category, setCategory] = useState(existing?.category || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [basePrice, setBasePrice] = useState(existing?.basePrice?.toString() || '');
  const [priceUnit, setPriceUnit] = useState(existing?.priceUnit || 'per_event');
  const [features, setFeatures] = useState((existing?.features || []).join(', '));
  const [serviceAreas, setServiceAreas] = useState((existing?.serviceAreas || []).join(', '));
  const [tags, setTags] = useState((existing?.tags || []).join(', '));
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return Alert.alert('Error', 'Service name is required');
    if (!category) return Alert.alert('Error', 'Please select a category');
    if (!basePrice || isNaN(basePrice)) return Alert.alert('Error', 'Enter a valid price');

    setLoading(true);
    try {
      const data = {
        name: name.trim(),
        category,
        description: description.trim(),
        basePrice: Number(basePrice),
        priceUnit,
        features: features.split(',').map((f) => f.trim()).filter(Boolean),
        serviceAreas: serviceAreas.split(',').map((a) => a.trim()).filter(Boolean),
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      if (isEdit) {
        await serviceAPI.update(existing._id, data);
        Alert.alert('Success', 'Service updated successfully');
      } else {
        await serviceAPI.create(data);
        Alert.alert('Success', 'Service created successfully');
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to save service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Service' : 'Add New Service'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Service Name *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Satyanarayan Puja" placeholderTextColor="#9CA3AF" />

        <Text style={styles.label}>Category *</Text>
        <View style={styles.chipRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, category === cat && styles.chipSelected]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextSelected]}>
                {getCategoryLabel(cat)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Describe your service..."
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Base Price (₹) *</Text>
        <TextInput style={styles.input} value={basePrice} onChangeText={setBasePrice} placeholder="5000" placeholderTextColor="#9CA3AF" keyboardType="numeric" />

        <Text style={styles.label}>Price Unit</Text>
        <View style={styles.chipRow}>
          {['per_event', 'per_day', 'per_hour', 'per_plate'].map((u) => (
            <TouchableOpacity
              key={u}
              style={[styles.chip, priceUnit === u && styles.chipSelected]}
              onPress={() => setPriceUnit(u)}
            >
              <Text style={[styles.chipText, priceUnit === u && styles.chipTextSelected]}>
                {u.replace('_', ' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Features (comma separated)</Text>
        <TextInput style={styles.input} value={features} onChangeText={setFeatures} placeholder="All samagri included, 2-3 hours" placeholderTextColor="#9CA3AF" />

        <Text style={styles.label}>Service Areas (comma separated)</Text>
        <TextInput style={styles.input} value={serviceAreas} onChangeText={setServiceAreas} placeholder="Delhi, Noida, Gurgaon" placeholderTextColor="#9CA3AF" />

        <Text style={styles.label}>Tags (comma separated)</Text>
        <TextInput style={styles.input} value={tags} onChangeText={setTags} placeholder="puja, wedding, ceremony" placeholderTextColor="#9CA3AF" />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>{isEdit ? 'Update Service' : 'Create Service'}</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDFA' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: TINT, paddingTop: 55, paddingBottom: 18, paddingHorizontal: spacing.lg,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...typography.h3, color: '#FFFFFF', fontWeight: '700' },
  body: { flex: 1 },
  bodyContent: { padding: spacing.lg },
  label: { ...typography.label, color: '#1A1A2E', marginBottom: 6, marginTop: 14, fontWeight: '600' },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: borderRadius.md, borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#1A1A2E', ...shadows.sm,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF',
  },
  chipSelected: { borderColor: TINT, backgroundColor: '#CCFBF1' },
  chipText: { fontSize: 13, fontWeight: '500', color: '#6B7280' },
  chipTextSelected: { color: TINT, fontWeight: '700' },
  submitBtn: {
    backgroundColor: TINT, height: 52, borderRadius: borderRadius.lg,
    alignItems: 'center', justifyContent: 'center', marginTop: 24,
  },
  submitText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
