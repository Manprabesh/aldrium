import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
  StatusBar,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";


//-----------Zustand-------------
import { setProfile } from "@/store/user";
// ─── Data ────────────────────────────────────────────────────────────────────

const SUB_INTERESTS: Record<string, { category: string; items: string[] }[]> = {
  "1": [
    // Just exploring
    {
      category: "Exploring",
      items: [
        "Casual conversations",
        "Philosophical talks",
        "Life styles",
        "Expanding comfort zone",
      ],
    },
    {
      category: "Discovery",
      items: ["New perspectives", "Cultural exchange", "Random topics", "Deep dives"],
    },
  ],
  "2": [
    // Meaningful connections
    {
      category: "Connection",
      items: ["Deep friendships", "Emotional support", "Shared values", "Long-term bonds"],
    },
    {
      category: "Community",
      items: ["Support groups", "Like-minded circles", "Mentorship", "Collaborative projects"],
    },
  ],
  "3": [
    // Expanding my network
    {
      category: "Network",
      items: ["Cofounder", "Business brainstorming", "Study buddy", "Accountability partner"],
    },
    {
      category: "Professional",
      items: ["Career growth", "Industry peers", "Freelance collabs", "Startup ecosystem"],
    },
  ],
  "4": [
    // Personal & Relationships
    {
      category: "Relationships",
      items: ["Dating", "Companionship", "Casual hangouts", "Friendship first"],
    },
    {
      category: "Personal Growth",
      items: ["Self-improvement", "Healthy habits", "Mindfulness", "Work-life balance"],
    },
  ],
  "5": [
    // Hobbies & Entertainment
    {
      category: "Creative",
      items: ["Art & Design", "Music & Podcasts", "Writing & Poetry", "Photography"],
    },
    {
      category: "Lifestyle",
      items: ["Gaming", "Travel & Adventure", "Food & Cooking", "Books & Literature"],
    },
  ],
  "6": [
    // Technology & Innovation
    {
      category: "Tech",
      items: ["AI & Machine Learning", "Web Development", "Cybersecurity", "Open Source"],
    },
    {
      category: "Innovation",
      items: ["Startups & VC", "Product Design", "Blockchain & Web3", "Future of Work"],
    },
  ],
};

const INTEREST_LABELS: Record<string, string> = {
  "1": "Just Exploring",
  "2": "Meaningful Connections",
  "3": "Expanding My Network",
  "4": "Personal & Relationships",
  "5": "Hobbies & Entertainment",
  "6": "Technology & Innovation",
};

// ─── Sub-option Row ───────────────────────────────────────────────────────────

function OptionRow({
  label,
  selected,
  onToggle,
  delay,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  delay: number;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, delay, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 10, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.spring(checkScale, {
      toValue: selected ? 1 : 0,
      tension: 200,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, [selected]);

  const onPressIn = () =>
    Animated.spring(pressAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(pressAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }, { scale: pressAnim }],
        marginBottom: 8,
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onToggle}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[styles.optionRow, selected && styles.optionRowSelected]}
      >
        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
          {label}
        </Text>
        <Animated.View style={[styles.checkCircle, selected && styles.checkCircleSelected, { transform: [{ scale: checkScale }] }]}>
          <Text style={styles.checkIcon}>✓</Text>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Category Section ─────────────────────────────────────────────────────────

function CategorySection({
  category,
  items,
  selected,
  onToggle,
  baseDelay,
}: {
  category: string;
  items: string[];
  selected: Set<string>;
  onToggle: (item: string) => void;
  baseDelay: number;
}) {
  return (
    <View style={styles.categoryContainer}>
      <Text style={styles.categoryTitle}>{category}</Text>
      {items.map((item, idx) => (
        <OptionRow
          key={item}
          label={item}
          selected={selected.has(item)}
          onToggle={() => onToggle(item)}
          delay={baseDelay + idx * 60}
        />
      ))}
    </View>
  );
}

// ----------------Set up profile --------------------


// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function SubInterests() {
  const router = useRouter();
  const params = useLocalSearchParams();
  console.log("params", params)

  const updateProfile = setProfile((s)=>s.saveProfile);
  const readProfile = setProfile((s)=>s.profile);

  // Accept either a single interestId or array of selected interest ids
  // e.g. /sub-interests?ids=1,3,6
  const rawIds = params.ids as string | undefined;
  const interestIds = rawIds ? rawIds.split(",") : ["1"];

  const [selected, setSelected] = useState<Set<string>>(new Set());

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(30)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 500, delay: 150, useNativeDriver: true }),
      Animated.spring(cardAnim, { toValue: 0, tension: 55, friction: 10, delay: 150, useNativeDriver: true }),
    ]).start();
  }, []);

  const toggleItem = (item: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(item) ? next.delete(item) : next.add(item);
      return next;
    });
  };

  const count = selected.size;

  // Build sections from selected interest ids
  const sections: { interestLabel: string; groups: { category: string; items: string[] }[] }[] = interestIds
    .map((id) => ({
      interestLabel: INTEREST_LABELS[id] ?? "Interests",
      groups: SUB_INTERESTS[id] ?? [],
    }))
    .filter((s) => s.groups.length > 0);

  const setUpProfile = () => {
    console.log("setting profile", selected);
    // updateProfile({interest:selected})
    updateProfile({ interest: Array.from(selected) });

    console.log("reading profile",readProfile);
    router.replace("/screen/profile")
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Background layers */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      {/* Progress tabs */}
      <Animated.View
        style={[
          styles.tabBar,
          {
            opacity: headerAnim,
            transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }],
          },
        ]}
      >
        {["Profile", "Interests", "Details"].map((tab, i) => (
          <View key={tab} style={styles.tabItem}>
            <Text style={[styles.tabText, i === 1 && styles.tabTextActive]}>{tab}</Text>
            {i === 1 && <View style={styles.tabIndicator} />}
          </View>
        ))}
      </Animated.View>

      {/* Scrollable content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Card */}
        <Animated.View
          style={[
            styles.card,
            { opacity: cardOpacity, transform: [{ translateY: cardAnim }] },
          ]}
        >
          {/* Card header */}
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Refine Interests</Text>
            <Text style={styles.cardSubtitle}>
              {count === 0 ? "Choose what matters to you" : `${count} option${count !== 1 ? "s" : ""} selected`}
            </Text>
          </View>

          {/* Sections */}
          {sections.map(({ interestLabel, groups }, sIdx) => (
            <View key={interestLabel}>
              {sections.length > 1 && (
                <Text style={styles.interestGroupLabel}>{interestLabel}</Text>
              )}
              {groups.map((group, gIdx) => (
                <CategorySection
                  key={group.category}
                  category={group.category}
                  items={group.items}
                  selected={selected}
                  onToggle={toggleItem}
                  baseDelay={sIdx * 300 + gIdx * 180 + 300}
                />
              ))}
            </View>
          ))}

          {/* CTA Button */}
          <TouchableOpacity
            style={[styles.ctaBtn, count === 0 && styles.ctaBtnDisabled]}
            disabled={count === 0}
            // onPress={() => console.log("selected",selected)}
            onPress={() => setUpProfile()}
            activeOpacity={0.85}
          >
            <Text style={styles.ctaBtnText}>
              {count === 0 ? "Select at least one" : `Complete Profile (${count} selected)`}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#1E0E4E",
  },
  bgTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "40%",
    backgroundColor: "#3D1F82",
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    opacity: 0.85,
  },
  bgBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "65%",
    backgroundColor: "#160A3A",
  },

  // Tab bar
  tabBar: {
    flexDirection: "row",
    paddingTop: Platform.OS === "ios" ? 56 : 36,
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
  },
  tabText: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: 0.3,
    paddingBottom: 8,
  },
  tabTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: "15%",
    right: "15%",
    height: 2.5,
    backgroundColor: "#6C47FF",
    borderRadius: 2,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },

  // Main card
  card: {
    backgroundColor: "rgba(80, 50, 140, 0.45)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(150,100,255,0.15)",
    overflow: "hidden",
    paddingBottom: 24,
  },
  cardHeader: {
    alignItems: "center",
    paddingTop: 28,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.07)",
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    letterSpacing: 0.2,
  },

  interestGroupLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.3)",
    letterSpacing: 2,
    textTransform: "uppercase",
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
  },

  // Category section
  categoryContainer: {
    marginHorizontal: 12,
    marginTop: 14,
    backgroundColor: "rgba(40,20,90,0.55)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(150,100,255,0.12)",
    padding: 12,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "rgba(255,255,255,0.75)",
    marginBottom: 10,
    letterSpacing: 0.3,
  },

  // Option row
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  optionRowSelected: {
    backgroundColor: "#1EA866",
    borderColor: "#28C47A",
  },
  optionLabel: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "500",
    flex: 1,
  },
  optionLabelSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  checkCircleSelected: {
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  checkIcon: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },

  // CTA
  ctaBtn: {
    marginHorizontal: 12,
    marginTop: 24,
    backgroundColor: "#1EA866",
    borderRadius: 14,
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#1EA866",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  ctaBtnDisabled: {
    backgroundColor: "rgba(30,168,102,0.3)",
    shadowOpacity: 0,
    elevation: 0,
  },
  ctaBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
});