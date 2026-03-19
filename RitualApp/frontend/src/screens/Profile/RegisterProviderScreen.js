import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { authAPI } from '../../services/api';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { getCategoryLabel } from '../../utils/helpers';

const ALL_CATEGORIES = ['pandit', 'catering', 'photography', 'videography', 'venue', 'decoration', 'transport', 'cleaning', 'online_puja'];

export default function RegisterProviderScreen() {
  const navigation = useNavigation();
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [experience, setExperience] = useState('');
  const [serviceAreas, setServiceAreas] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]);
  };

  const handleSubmit = async () => {
    if (!businessName.trim() || selectedCategories.length === 0) {
      return Alert.alert('Error', 'Please fill business name and select at least one category');
    }
    setLoading(true);
    try {
      await authAPI.registerProvider({
        businessName, description, experience: Number(experience) || 0,
        categories: selectedCategories,
        serviceAreas: serviceAreas.split(',').map((s) => s.trim()).filter(Boolean),
      });
      Alert.alert('Success!', 'Your provider application has been submitted for review.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to register');
    } finally { setLoading(false); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Become a Provider</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Ionicons name="briefcase" size={28} color={colors.primary} />
          <Text style={styles.infoTitle}>Join as a Service Provider</Text>
          <Text style={styles.infoText}>List your services and reach thousands of customers looking for rituals and event services.</Text>
        </View>
        <Input label="Business Name" placeholder="Your business name" value={businessName} onChangeText={setBusinessName} icon="storefront-outline" />
        <Input label="Description" placeholder="Describe your services" value={description} onChangeText={setDescription} multiline numberOfLines={3} icon="document-text-outline" />
        <Input label="Experience (years)" placeholder="e.g., 5" value={experience} onChangeText={setExperience} keyboardType="numeric" icon="time-outline" />
        <Input label="Service Areas" placeholder="Delhi, Noida, Gurgaon" value={serviceAreas} onChangeText={setServiceAreas} icon="location-outline" />
        <Text style={styles.catLabel}>Service Categories</Text>
        <View style={styles.catGrid}>
          {ALL_CATEGORIES.map((cat) => {
            const sel = selectedCategories.includes(cat);
            return (
              <TouchableOpacity key={cat} style={[styles.catChip, sel && styles.catChipActive]} onPress={() => toggleCategory(cat)} activeOpacity={0.7}>
                <Ionicons name={sel ? 'checkmark-circle' : 'add-circle-outline'} size={18} color={sel ? '#FFF' : colors.primary} />
                <Text style={[styles.catChipText, sel && styles.catChipTextActive]}>{getCategoryLabel(cat)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Button title="Submit Application" onPress={handleSubmit} loading={loading} style={styles.submitBtn} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingTop: 50, paddingBottom: spacing.md, backgroundColor: colors.surface, ...shadows.sm },
  backBtn: { padding: spacing.xs },
  headerTitle: { ...typography.h3, color: colors.text },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  infoCard: { backgroundColor: colors.primary + '10', borderRadius: borderRadius.lg, padding: spacing.lg, alignItems: 'center', marginBottom: spacing.xl },
  infoTitle: { ...typography.h3, color: colors.text, marginTop: spacing.sm, textAlign: 'center' },
  infoText: { ...typography.bodySmall, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs },
  catLabel: { ...typography.label, color: colors.text, marginBottom: spacing.sm, marginTop: spacing.sm },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full, borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.surface },
  catChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catChipText: { ...typography.bodySmall, color: colors.primary, fontWeight: '500' },
  catChipTextActive: { color: '#FFF' },
  submitBtn: { marginTop: spacing.md },
});
