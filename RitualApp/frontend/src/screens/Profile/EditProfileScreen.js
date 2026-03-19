import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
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
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Button from '../../components/Button';

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    setForm({
      name: user?.name || user?.firstName || '',
      phone: user?.phone || '',
      street: user?.address?.street || user?.street || '',
      city: user?.address?.city || user?.city || '',
      state: user?.address?.state || user?.state || '',
      pincode: user?.address?.pincode || user?.pincode || '',
    });
  }, [user]);

  const getInitials = () => {
    const name = form.name || user?.name || user?.email || 'U';
    const parts = String(name).split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return String(name).slice(0, 2).toUpperCase();
  };

  const handleChangePhoto = () => {
    Alert.alert(
      'Change Photo',
      'Photo upload coming soon. You can update your profile picture in the next update.',
      [{ text: 'OK' }]
    );
  };

  const handleSave = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        address: {
          street: form.street.trim() || undefined,
          city: form.city.trim() || undefined,
          state: form.state.trim() || undefined,
          pincode: form.pincode.trim() || undefined,
        },
      };
      await updateUser(payload);
      Alert.alert('Success', 'Profile updated successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Edit Profile"
        onBack={() => navigation.goBack()}
        rightText="Save"
        onRightPress={handleSave}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials()}</Text>
          </View>
          <TouchableOpacity
            style={styles.changePhotoBtn}
            onPress={handleChangePhoto}
            activeOpacity={0.7}
          >
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <Input
          label="Full Name"
          placeholder="Enter your full name"
          value={form.name}
          onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
          icon="person-outline"
        />
        <Input
          label="Phone"
          placeholder="Enter your phone number"
          value={form.phone}
          onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))}
          icon="call-outline"
          keyboardType="phone-pad"
        />

        <Text style={styles.sectionTitle}>Address</Text>
        <Input
          label="Street"
          placeholder="Street address"
          value={form.street}
          onChangeText={(v) => setForm((f) => ({ ...f, street: v }))}
        />
        <Input
          label="City"
          placeholder="City"
          value={form.city}
          onChangeText={(v) => setForm((f) => ({ ...f, city: v }))}
        />
        <Input
          label="State"
          placeholder="State"
          value={form.state}
          onChangeText={(v) => setForm((f) => ({ ...f, state: v }))}
        />
        <Input
          label="Pincode"
          placeholder="Pincode"
          value={form.pincode}
          onChangeText={(v) => setForm((f) => ({ ...f, pincode: v }))}
          keyboardType="number-pad"
        />

        <Button
          title="Save Changes"
          onPress={handleSave}
          loading={loading}
          style={styles.saveButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '700',
  },
  changePhotoBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  changePhotoText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
