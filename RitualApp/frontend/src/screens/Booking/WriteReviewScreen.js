import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { reviewAPI } from '../../services/api';
import Button from '../../components/Button';
import Input from '../../components/Input';

export default function WriteReviewScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { serviceId, bookingId, serviceName } = route.params || {};
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return Alert.alert('Error', 'Please select a rating');
    if (!comment.trim()) return Alert.alert('Error', 'Please write a review');
    setLoading(true);
    try {
      await reviewAPI.create({ serviceId, bookingId, rating, title, comment });
      Alert.alert('Thank You!', 'Your review has been submitted.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Write Review</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {serviceName && (
          <Text style={styles.serviceName}>How was "{serviceName}"?</Text>
        )}
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <TouchableOpacity key={s} onPress={() => setRating(s)} activeOpacity={0.7}>
              <Ionicons
                name={s <= rating ? 'star' : 'star-outline'}
                size={44}
                color={s <= rating ? colors.star : colors.borderLight}
              />
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.ratingLabel}>
          {rating === 0 ? 'Tap to rate' : ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
        </Text>
        <Input label="Title (optional)" placeholder="Sum up your experience" value={title} onChangeText={setTitle} icon="text-outline" />
        <Input label="Your Review" placeholder="Tell others about your experience..." value={comment} onChangeText={setComment} multiline numberOfLines={5} icon="chatbubble-outline" />
        <Button title="Submit Review" onPress={handleSubmit} loading={loading} style={styles.submitBtn} />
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
  serviceName: { ...typography.h3, color: colors.text, textAlign: 'center', marginBottom: spacing.lg },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: spacing.sm },
  ratingLabel: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl },
  submitBtn: { marginTop: spacing.lg },
});
