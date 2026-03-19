import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { configureGoogleSignIn, signInWithGoogle } from '../../services/googleAuth';

const { height } = Dimensions.get('window');
const TOP_SECTION_HEIGHT = height * 0.3;

export default function RegisterScreen({ navigation }) {
  const { register, loginWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password, role });
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Registration failed. Please try again.';
      Alert.alert('Registration Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top section - 30% - Primary gradient area */}
        <View style={[styles.topSection, { height: TOP_SECTION_HEIGHT }]}>
          <View style={[StyleSheet.absoluteFill, styles.primaryBackground]} />
          <Text style={styles.brandName}>Create Account</Text>
          <Text style={styles.tagline}>Join the celebration</Text>
        </View>

        {/* White card overlapping */}
        <View style={styles.cardWrapper}>
          <View style={styles.whiteCard}>
            <Input
              placeholder="Full Name"
              value={name}
              onChangeText={setName}
              icon="person-outline"
            />
            <Input
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              icon="mail-outline"
              keyboardType="email-address"
            />
            <Input
              placeholder="Phone"
              value={phone}
              onChangeText={setPhone}
              icon="call-outline"
              keyboardType="phone-pad"
            />
            <Input
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              icon="lock-closed-outline"
              secureTextEntry
            />

            {/* Role Selector */}
            <Text style={styles.roleLabel}>I am a</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity
                style={[
                  styles.roleCard,
                  role === 'customer' && styles.roleCardSelected,
                ]}
                onPress={() => setRole('customer')}
                activeOpacity={0.7}
              >
                <View style={[styles.roleIconWrap, role === 'customer' && styles.roleIconWrapSelected]}>
                  <Ionicons
                    name="person"
                    size={28}
                    color={role === 'customer' ? colors.primary : colors.textSecondary}
                  />
                </View>
                <Text style={[styles.roleTitle, role === 'customer' && styles.roleTitleSelected]}>
                  Customer
                </Text>
                <Text style={styles.roleSubtitle}>I want to book</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleCard,
                  role === 'provider' && styles.roleCardSelected,
                ]}
                onPress={() => setRole('provider')}
                activeOpacity={0.7}
              >
                <View style={[styles.roleIconWrap, role === 'provider' && styles.roleIconWrapSelected]}>
                  <Ionicons
                    name="briefcase"
                    size={28}
                    color={role === 'provider' ? colors.primary : colors.textSecondary}
                  />
                </View>
                <Text style={[styles.roleTitle, role === 'provider' && styles.roleTitleSelected]}>
                  Provider
                </Text>
                <Text style={styles.roleSubtitle}>I want to provide services</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.registerButtonWrapper}>
              <Button
                title="Register"
                onPress={handleRegister}
                variant="primary"
                loading={loading}
                style={styles.registerButton}
                textStyle={styles.registerButtonText}
              />
            </View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.googleButton}
              onPress={async () => {
                setGoogleLoading(true);
                try {
                  const result = await signInWithGoogle();
                  if (result?.idToken) {
                    await loginWithGoogle(result.idToken);
                  }
                } catch (err) {
                  Alert.alert('Google Sign-Up Error', err?.message || 'Something went wrong');
                } finally {
                  setGoogleLoading(false);
                }
              }}
              activeOpacity={0.7}
              disabled={googleLoading}
            >
              <Ionicons name="logo-google" size={22} color={colors.text} />
              <Text style={styles.googleButtonText}>
                {googleLoading ? 'Signing up...' : 'Sign up with Google'}
              </Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                activeOpacity={0.7}
              >
                <Text style={styles.linkText}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  topSection: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  primaryBackground: {
    backgroundColor: colors.primary,
  },
  brandName: {
    ...typography.h1,
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  tagline: {
    ...typography.body,
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  cardWrapper: {
    marginTop: -30,
    paddingHorizontal: spacing.lg,
  },
  whiteCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    ...shadows.lg,
  },
  roleLabel: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  roleRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  roleCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...shadows.sm,
  },
  roleCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight + '15',
  },
  roleIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  roleIconWrapSelected: {
    backgroundColor: colors.primaryLight + '40',
  },
  roleTitle: {
    ...typography.h4,
    fontSize: 15,
    color: colors.text,
    marginBottom: 2,
  },
  roleTitleSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  roleSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  registerButtonWrapper: {
    marginBottom: spacing.lg,
  },
  registerButton: {
    height: 52,
    borderRadius: borderRadius.lg,
    width: '100%',
  },
  registerButtonText: {
    fontWeight: '700',
    fontSize: 17,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginHorizontal: spacing.md,
    fontWeight: '500',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  googleButtonText: {
    ...typography.button,
    color: colors.text,
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  linkText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '700',
  },
});
