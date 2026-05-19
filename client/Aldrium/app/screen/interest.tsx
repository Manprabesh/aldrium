import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  ImageBackground,
  StatusBar,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import SubInterests from "./subInterest";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48 - 10) / 2; // 2 columns with padding + gap
const CARD_HEIGHT = CARD_WIDTH * 1.05;

const INTERESTS = [
  {
    id: "1",
    label: "Exploring",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80",
    color: "rgba(20,160,100,0.55)",
  },
  {
    id: "2",
    label: "Meaningful connections",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80",
    color: "rgba(80,130,220,0.5)",
  },
  {
    id: "3",
    label: "Expanding my network",
    image: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=400&q=80",
    color: "rgba(180,80,120,0.5)",
  },
  {
    id: "4",
    label: "Personal & Relationships",
    image: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&q=80",
    color: "rgba(60,60,100,0.45)",
  },
  {
    id: "5",
    label: "Hobbies & Entertainment",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400&q=80",
    color: "rgba(40,40,80,0.5)",
  },
  {
    id: "6",
    label: "Technology & Innovation",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80",
    color: "rgba(30,60,120,0.5)",
  },
];

function InterestCard({
  item,
  selected,
  onToggle,
  delay,
}: {
  item: (typeof INTERESTS)[0];
  selected: boolean;
  onToggle: () => void;
  delay: number;
}) {
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 60,
        friction: 8,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.spring(checkScale, {
      toValue: selected ? 1 : 0,
      tension: 180,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, [selected]);

  const pressAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(pressAnim, { toValue: 0.95, tension: 200, friction: 10, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(pressAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        { opacity, transform: [{ scale: Animated.multiply(scale, pressAnim) }] },
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onToggle}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.card, selected && styles.cardSelected]}
      >
        <ImageBackground
          source={{ uri: item.image }}
          style={styles.cardImage}
          imageStyle={styles.cardImageStyle}
        >
          {/* Color overlay */}
          <View style={[styles.cardOverlay, { backgroundColor: item.color }]} />
          {/* Bottom gradient */}
          <View style={styles.cardGradient} />

          {/* Checkmark */}
          <Animated.View
            style={[styles.checkmark, { transform: [{ scale: checkScale }] }]}
          >
            <Text style={styles.checkmarkIcon}>✓</Text>
          </Animated.View>

          {/* Label */}
          <View style={styles.cardLabelContainer}>
            <Text style={styles.cardLabel}>{item.label}</Text>
          </View>
        </ImageBackground>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function Interests() {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [subInterest, setShowSubInterest] = useState<Boolean>(false)
  const headerAnim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(30)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(footerOpacity, {
        toValue: 1,
        duration: 600,
        delay: 700,
        useNativeDriver: true,
      }),
      Animated.spring(footerAnim, {
        toValue: 0,
        tension: 60,
        friction: 10,
        delay: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const toggleInterest = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const count = selected.size;

  // Pair cards into rows
  const rows: (typeof INTERESTS)[] = [];
  for (let i = 0; i < INTERESTS.length; i += 2) {
    rows.push(INTERESTS.slice(i, i + 2));
  }

  return (
    // subInterest ? <SubInterests items={selected}/> :  
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Purple gradient background */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.headerTitle}>Your Interests</Text>
        <Text style={styles.headerSubtitle}>What brings you here today?</Text>
      </Animated.View>

      {/* Grid */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {rows.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {row.map((item, colIdx) => (
              <InterestCard
                key={item.id}
                item={item}
                selected={selected.has(item.id)}
                onToggle={() => toggleInterest(item.id)}
                delay={rowIdx * 120 + colIdx * 60 + 200}
              />
            ))}
          </View>
        ))}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Footer */}
      <Animated.View
        style={[
          styles.footer,
          {
            opacity: footerOpacity,
            transform: [{ translateY: footerAnim }],
          },
        ]}
      >
        <Text style={styles.selectedCount}>
          {count === 0
            ? "Select your interests"
            : `${count} interest${count !== 1 ? "s" : ""} selected`}
        </Text>
        <TouchableOpacity
          style={[styles.continueBtn, count === 0 && styles.continueBtnDisabled]}
          disabled={count === 0}
          onPress={() => {
            console.log("selected", selected)
            router.push({
              pathname: "/screen/subInterest",
              params: {ids: Array.from(selected)}
            });
            setShowSubInterest(true);
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.continueBtnText}>Continue to Details</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#2D1B69",
  },

  // Background layers — purple gradient feel
  bgTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
    backgroundColor: "#3D1F82",
    opacity: 0.9,
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
  },
  bgBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "55%",
    backgroundColor: "#1E0E4E",
  },

  // Header
  header: {
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 20,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.55)",
    letterSpacing: 0.2,
  },

  // Grid
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 4,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },

  // Card
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  card: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  cardSelected: {
    borderColor: "rgba(255,255,255,0.6)",
  },
  cardImage: {
    flex: 1,
    justifyContent: "flex-end",
  },
  cardImageStyle: {
    borderRadius: 16,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
    // Simulate bottom gradient
    backgroundColor: "transparent",
    // We'll use a View trick
    top: "40%",
    // background: "linear-gradient(transparent, rgba(0,0,0,0.7))",
  },

  // Checkmark badge
  checkmark: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.9)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  checkmarkIcon: {
    color: "#3D1F82",
    fontSize: 14,
    fontWeight: "800",
  },

  // Card label
  cardLabelContainer: {
    padding: 12,
    paddingTop: 24,
    // Darker area at bottom
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  cardLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  // Footer
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    paddingTop: 12,
    backgroundColor: "rgba(30,14,78,0.95)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)",
  },
  selectedCount: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  continueBtn: {
    backgroundColor: "#6C47FF",
    borderRadius: 14,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#6C47FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  continueBtnDisabled: {
    backgroundColor: "rgba(108,71,255,0.35)",
    shadowOpacity: 0,
    elevation: 0,
  },
  continueBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
});