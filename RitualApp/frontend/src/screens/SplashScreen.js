import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen({ onFinish }) {
  const brandScale = useRef(new Animated.Value(0.3)).current;
  const brandOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(0.4)).current;
  const dot2 = useRef(new Animated.Value(0.4)).current;
  const dot3 = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    // Brand name: starts scale 0.3, opacity 0 → animates to scale 1, opacity 1 over 800ms
    Animated.parallel([
      Animated.timing(brandScale, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(brandOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Tagline: fades in after 400ms delay, opacity 0→1 over 600ms
    Animated.timing(taglineOpacity, {
      toValue: 1,
      duration: 600,
      delay: 400,
      useNativeDriver: true,
    }).start();

    // Icon: fades in after 700ms delay
    Animated.timing(iconOpacity, {
      toValue: 1,
      duration: 500,
      delay: 700,
      useNativeDriver: true,
    }).start();

    // Pulsating dots animation
    const pulseDot = (anim, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.4,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      );
    pulseDot(dot1, 0).start();
    pulseDot(dot2, 150).start();
    pulseDot(dot3, 300).start();

    // Call onFinish after 2 seconds
    const timer = setTimeout(() => {
      onFinish?.();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.brandContainer,
          {
            opacity: brandOpacity,
            transform: [{ scale: brandScale }],
          },
        ]}
      >
        <Text style={styles.brandName}>RitualEdge</Text>
      </Animated.View>

      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Your Complete Event Partner
      </Animated.Text>

      <Animated.View style={[styles.iconContainer, { opacity: iconOpacity }]}>
        <Ionicons name="flower-outline" size={40} color="white" />
      </Animated.View>

      <View style={styles.loaderContainer}>
        <View style={styles.dotsRow}>
          <Animated.View style={[styles.dot, { opacity: dot1 }]} />
          <Animated.View style={[styles.dot, { opacity: dot2 }]} />
          <Animated.View style={[styles.dot, { opacity: dot3 }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  brandContainer: {
    alignItems: 'center',
  },
  brandName: {
    fontSize: 42,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: 'white',
    marginTop: 12,
    opacity: 0.9,
  },
  iconContainer: {
    marginTop: 24,
  },
  loaderContainer: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
    marginHorizontal: 4,
  },
});
