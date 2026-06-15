import React, { useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ── Types ──────────────────────────────────────────────
type VibeType = "Introvert" | "Extrovert" | "Ambivert";
type MindsetType = "Creative" | "Analytical" | "Spiritual" | "Hustler";
type LocationFilter = "Nearby" | "State" | "Country" | "Worldwide";
type PersonalityFilter = "All" | "Online" | "Creative" | "Hustler" | "Spiritual";
import { useRouter } from "expo-router";

interface User {
  id: string;
  name: string;
  age: number;
  avatar: string;
  bio: string;
  interests: string[];
  hobbies: string[];
  vibe: VibeType;
  mindset: MindsetType;
  available: boolean;
  distance: number;
  state: string;
  country: string;
}

interface UserWithScore extends User {
  matchPct: number;
}

//── zustand store ────────────────────────────────────────
import useBear from "@/store/user";
import { MatchUser } from "@/store/user";


// ── Match Logic ────────────────────────────────────────
const MY_INTERESTS = ["Reading", "Coding", "AI", "Startups", "Fitness"];
const MY_MINDSET: MindsetType = "Hustler";

function computeMatch(user: User, location: LocationFilter, filter: PersonalityFilter): number {
  let score = 0;
  const mutual = user.interests.filter((i) => MY_INTERESTS.includes(i)).length;
  score += (mutual / MY_INTERESTS.length) * 40;
  if (user.mindset === MY_MINDSET) score += 20; else score += 5;
  if (user.available) score += 15;
  if (location === "Nearby" && user.distance <= 50) score += 25;
  else if (location === "State" && user.distance <= 200) score += 20;
  else if (location === "Country" && user.distance <= 1000) score += 15;
  else score += 10;
  return Math.min(Math.round(score), 100);
}

function getMatchColor(pct: number): string {
  if (pct >= 80) return "#4ADE80";
  if (pct >= 55) return "#FACC15";
  return "#F87171";
}

function getMatchLabel(pct: number): string {
  if (pct >= 85) return "Excellent";
  if (pct >= 70) return "Strong";
  if (pct >= 55) return "Good";
  return "Low";
}

function getMutualCount(user: User): number {
  return user.interests.filter((i) => MY_INTERESTS.includes(i)).length;
}

// ── Data ───────────────────────────────────────────────
const DUMMY_USERS: User[] = [
  { id: "1", name: "Aditya Sharma", age: 22, avatar: "https://i.pravatar.cc/150?img=11", bio: "Building the next big thing 🚀 | Love deep talks", interests: ["Startups", "AI", "Coding", "Fitness"], hobbies: ["Gym", "Podcasts", "Chess"], vibe: "Introvert", mindset: "Hustler", available: true, distance: 5, state: "Assam", country: "India" },
  { id: "2", name: "Priya Nath", age: 21, avatar: "https://i.pravatar.cc/150?img=5", bio: "Art & philosophy 🎨 | Finding meaning everywhere", interests: ["Art", "Philosophy", "Reading", "Meditation"], hobbies: ["Painting", "Journaling", "Yoga"], vibe: "Introvert", mindset: "Spiritual", available: true, distance: 14, state: "Assam", country: "India" },
  { id: "3", name: "Rahul Gogoi", age: 24, avatar: "https://i.pravatar.cc/150?img=3", bio: "Gym bro who reads books 📚 | Stoic mindset", interests: ["Fitness", "Reading", "Stoicism", "Coding"], hobbies: ["Gym", "Running", "Cooking"], vibe: "Ambivert", mindset: "Analytical", available: false, distance: 30, state: "Assam", country: "India" },
  { id: "4", name: "Sneha Das", age: 20, avatar: "https://i.pravatar.cc/150?img=9", bio: "Music is life 🎵 | Weekend hiker", interests: ["Music", "Travel", "Fitness", "Photography"], hobbies: ["Guitar", "Hiking", "Vlogging"], vibe: "Extrovert", mindset: "Creative", available: true, distance: 48, state: "Manipur", country: "India" },
  { id: "5", name: "Karan Bora", age: 23, avatar: "https://i.pravatar.cc/150?img=7", bio: "Entrepreneur in making 💡 | AI enthusiast", interests: ["AI", "Startups", "Coding", "Reading", "Finance"], hobbies: ["Chess", "Podcasts", "Networking"], vibe: "Ambivert", mindset: "Hustler", available: true, distance: 75, state: "Manipur", country: "India" },
  { id: "6", name: "Ankita Roy", age: 19, avatar: "https://i.pravatar.cc/150?img=10", bio: "Design is thinking made visual ✏️", interests: ["Design", "Art", "Psychology", "Music"], hobbies: ["Sketching", "Dancing", "Reading"], vibe: "Introvert", mindset: "Creative", available: false, distance: 110, state: "West Bengal", country: "India" },
  { id: "7", name: "Vikram Verma", age: 25, avatar: "https://i.pravatar.cc/150?img=12", bio: "Data & decisions 📊 | Minimalist lifestyle", interests: ["Coding", "AI", "Finance", "Fitness"], hobbies: ["Cycling", "Chess", "Cooking"], vibe: "Introvert", mindset: "Analytical", available: true, distance: 260, state: "Delhi", country: "India" },
  { id: "8", name: "Meera Kalita", age: 22, avatar: "https://i.pravatar.cc/150?img=20", bio: "Spiritual seeker 🌿 | Nature & silence", interests: ["Meditation", "Spirituality", "Reading", "Nature"], hobbies: ["Yoga", "Gardening", "Writing"], vibe: "Introvert", mindset: "Spiritual", available: true, distance: 390, state: "Maharashtra", country: "India" },
  { id: "9", name: "Rohan Paul", age: 26, avatar: "https://i.pravatar.cc/150?img=15", bio: "Full stack human 😄 | Startups & coffee", interests: ["Startups", "Coding", "Reading", "Travel"], hobbies: ["Hackathons", "Blogging", "Photo"], vibe: "Extrovert", mindset: "Hustler", available: false, distance: 810, state: "Karnataka", country: "India" },
  { id: "10", name: "Sofia Williams", age: 23, avatar: "https://i.pravatar.cc/150?img=25", bio: "Tech x creativity 🌐 | Global citizen", interests: ["AI", "Design", "Music", "Fitness", "Startups"], hobbies: ["Surfing", "DJing", "3D Art"], vibe: "Extrovert", mindset: "Creative", available: true, distance: 9500, state: "California", country: "USA" },
];

const VIBE_COLORS: Record<VibeType, { bg: string; text: string }> = {
  Introvert: { bg: "rgba(124,58,237,0.18)", text: "#C4B5FD" },
  Extrovert: { bg: "rgba(219,39,119,0.18)", text: "#F9A8D4" },
  Ambivert: { bg: "rgba(8,145,178,0.18)", text: "#67E8F9" },
};

const MINDSET_ICONS: Record<MindsetType, string> = {
  Creative: "🎨", Analytical: "🔬", Spiritual: "🌿", Hustler: "🚀",
};

const LOCATION_FILTERS: { label: LocationFilter; icon: string; desc: string }[] = [
  { label: "Nearby", icon: "📍", desc: "< 50 km" },
  { label: "State", icon: "🏙️", desc: "Same state" },
  { label: "Country", icon: "🇮🇳", desc: "India" },
  { label: "Worldwide", icon: "🌍", desc: "Global" },
];

const PERSONALITY_FILTERS: PersonalityFilter[] = ["All", "Online", "Creative", "Hustler", "Spiritual"];

// ── Helpers ────────────────────────────────────────────
function applyLocationFilter(users: UserWithScore[], loc: LocationFilter): UserWithScore[] {
  switch (loc) {
    case "Nearby": return users.filter((u) => u.distance <= 50);
    case "State": return users.filter((u) => ["Assam", "Manipur"].includes(u.state));
    case "Country": return users.filter((u) => u.country === "India");
    case "Worldwide": return users;
  }
}

function applyPersonalityFilter(users: UserWithScore[], f: PersonalityFilter): UserWithScore[] {
  if (f === "All") return users;
  if (f === "Online") return users.filter((u) => u.available);
  return users.filter((u) => u.mindset === f);
}

// ── AnimatedMatchBar ───────────────────────────────────
function AnimatedMatchBar({ percentage }: { percentage: number }) {
  const animWidth = useRef(new Animated.Value(0)).current;
  const color = getMatchColor(percentage);

  React.useEffect(() => {
    Animated.timing(animWidth, { toValue: percentage, duration: 900, useNativeDriver: false }).start();
  }, [percentage]);

  const width = animWidth.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] });

  return (
    <View style={styles.matchBarTrack}>
      <Animated.View style={[styles.matchBarFill, { width, backgroundColor: color }]} />
    </View>
  );
}
import { useEffect } from "react";
// ── UserCard ───────────────────────────────────────────
function UserCard({ user }: { user: MatchUser; }) {
  const router = useRouter();

  console.log("interests", user.interests)
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [followed, setFollowed] = useState(false);
  const color = getMatchColor(user.matchPercentage);
  const label = getMatchLabel(user.matchPercentage);
 useEffect(() => {
  setFollowed(user.following ?? false);
}, [user.following]);
  // const mutual = getMutualCount(user);
  // const distLabel = user.distance < 1000
  //   ? `${user.distance} km`
  //   : `${(user.distance / 1000).toFixed(1)}k km`;

  const onPressIn = () => Animated.spring(scaleAnim, { toValue: 0.975, useNativeDriver: true }).start();
  const onPressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
    // router.push(`/(tabs)/profile?query=${user}`)
    router.push({
      pathname: "/screen/userProfile",
      params: {
        userId: user.email,
      },
    });

  };
  const navigateText = () => {
    console.log("odisjfo")
    router.push({
      pathname: "/screen/text/",
      params: { id: user.email, name: user.name, avatar: user.avatar, online: "true" },
    } as any)
  }


  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity activeOpacity={1} onPressIn={onPressIn} onPressOut={onPressOut} style={styles.card}>

        {/* ── Main Row ── */}
        <View style={styles.mainRow}>

          {/* Avatar */}
          <View style={styles.avatarWrapper}>
            <Image source={user?.avatar ? { uri: user.avatar } : undefined} style={styles.avatar} />
            {/* <View style={[styles.onlineDot, { backgroundColor: user.available ? "#4ADE80" : "#3a3a50" }]} /> */}
          </View>

          {/* Center info */}
          <View style={styles.centerInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{user.name}</Text>
              {/* <Text style={styles.age}>, {user.age}</Text> */}
              {/* <Text style={styles.mindsetIcon}>{MINDSET_ICONS[user.mindset]}</Text> */}
            </View>

            <Text style={styles.bio} numberOfLines={1}>{user.bio}</Text>

            {/* <View style={styles.metaRow}>
              <View style={[styles.vibePill, { backgroundColor: VIBE_COLORS[user.vibe].bg }]}>
                <Text style={[styles.vibeText, { color: VIBE_COLORS[user.vibe].text }]}>{user.vibe}</Text>
              </View>
              <Text style={styles.locationMeta}>📍 {user.state} · {distLabel}</Text>
            </View> */}

            {/* Match bar + percentage inline */}
            <View style={styles.matchRow}>
              <AnimatedMatchBar percentage={user.matchPercentage} />
              <View style={[styles.matchPctPill, { borderColor: `${color}40`, backgroundColor: `${color}12` }]}>
                <View style={[styles.matchDot, { backgroundColor: color }]} />
                <Text style={[styles.matchPctText, { color }]}>{user.matchPercentage}%</Text>
              </View>
            </View>

            {/* Match label line */}
            {/* <Text style={[styles.matchLabelText, { color: `${color}99` }]}>
              {label} match · {mutual > 0 ? `${mutual} shared interest${mutual > 1 ? "s" : ""}` : "Low overlap"}
            </Text> */}
          </View>

          {/* Right: Follow + Chat stacked */}
          <View style={styles.actionCol}>
            <TouchableOpacity
              style={[styles.followBtn, followed && styles.followBtnActive]}
              onPress={() => setFollowed((p) => !p)}
            >
              <Text style={[styles.followText, followed && styles.followTextActive]}>
                {followed ? "✓ Following" : "+ Follow"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.chatBtn} onPress={() => navigateText()}>
              <Text style={styles.chatIcon}>💬</Text>
              <Text style={styles.chatLabel} >Chat</Text>
            </TouchableOpacity>
          </View>

        </View>

        {/* ── Divider ── */}
        <View style={styles.divider} />

        {/* ── Interest Tags ── */}
        <View style={styles.tagsRow}>
          {user.interests?.map((tag) => {
            // console.log
            // const isMutual = MY_INTERESTS.includes(tag);
            return (
              <View key={tag} style={[styles.tag, styles.tagMutual]}>
                <Text style={[styles.tagText, styles.tagTextMutual]}>{tag}</Text>
              </View>
            );
          })}
          {/* {user.hobbies.map((h) => (
            <View key={h} style={styles.hobbyTag}>
              <Text style={styles.hobbyTagText}>{h}</Text>
            </View>
          ))} */}
        </View>

      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Main ───────────────────────────────────────────────
export default function UserList() {
  const [locationFilter, setLocationFilter] = useState<LocationFilter>("Worldwide");
  const [personalityFilter, setPersonalityFilter] = useState<PersonalityFilter>("All");
  const savedUser = useBear(s => s.users);
  console.log("Saved user -------", savedUser);

  const withScores: UserWithScore[] = DUMMY_USERS.map((u) => ({
    ...u,
    matchPct: computeMatch(u, locationFilter, personalityFilter),
  }));

  const filtered = applyPersonalityFilter(
    applyLocationFilter(withScores, locationFilter),
    personalityFilter
  ).sort((a, b) => b.matchPct - a.matchPct);

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Discover</Text>
          <Text style={styles.headerSub}>{filtered.length} people match your vibe</Text>
        </View>
        <View style={styles.myVibePill}>
          <Text style={styles.myVibeText}>🚀 Hustler · {MY_INTERESTS.length} interests</Text>
        </View>
      </View>

      {/* Radius */}
      <Text style={styles.sectionLabel}>RADIUS</Text>
      <View style={styles.locationRow}>
        {LOCATION_FILTERS.map(({ label, icon, desc }) => {
          const active = locationFilter === label;
          return (
            <TouchableOpacity key={label} onPress={() => setLocationFilter(label)}
              style={[styles.locationCard, active && styles.locationCardActive]}
            >
              <Text style={styles.locationIcon}>{icon}</Text>
              <Text style={[styles.locationLabel, active && styles.locationLabelActive]}>{label}</Text>
              <Text style={[styles.locationDesc, active && styles.locationDescActive]}>{desc}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Vibe filter */}
      <View>
        <Text style={[styles.sectionLabel, { marginTop: 18 }]}>VIBE</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 10, }} contentContainerStyle={{ gap: 8 }}
        >
          {PERSONALITY_FILTERS.map((f) => (
            <TouchableOpacity key={f} onPress={() => setPersonalityFilter(f)}
              style={[styles.filterChip, personalityFilter === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, personalityFilter === f && styles.filterTextActive]}>
                {f === "Creative" ? "🎨 " : f === "Hustler" ? "🚀" : f === "Spiritual" ? "🌿 " : f === "Online" ? "🟢 " : ""}
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={savedUser}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          // console.log("items ->",item.length)
          return <UserCard user={item} />
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40, gap: 12 }}
      />
      {/* List */}
      {/* {filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 36 }}>🔍</Text>
          <Text style={styles.emptyText}>No one nearby yet</Text>
          <Text style={styles.emptySubtext}>Try expanding your radius</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <UserCard user={item} matchPct={item.matchPct} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40, gap: 12 }}
        />
      )} */}
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: "#09090F",
    paddingHorizontal: 16, paddingTop: 56,
  },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: "#F1F1F6", letterSpacing: -0.6 },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.28)", marginTop: 3 },
  myVibePill: {
    backgroundColor: "rgba(108,99,255,0.12)", borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: "rgba(108,99,255,0.25)",
  },
  myVibeText: { color: "#A29BFF", fontSize: 11, fontWeight: "700" },

  sectionLabel: {
    fontSize: 10, fontWeight: "700", letterSpacing: 1.8,
    color: "rgba(255,255,255,0.2)", marginBottom: 10,
  },

  locationRow: { flexDirection: "row", gap: 8 },
  locationCard: {
    flex: 1, alignItems: "center", paddingVertical: 10,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)",
  },
  locationCardActive: { backgroundColor: "rgba(108,99,255,0.15)", borderColor: "rgba(108,99,255,0.45)" },
  locationIcon: { fontSize: 15, marginBottom: 3 },
  locationLabel: { fontSize: 10, fontWeight: "700", color: "rgba(255,255,255,0.35)" },
  locationLabelActive: { color: "#A29BFF" },
  locationDesc: { fontSize: 9, color: "rgba(255,255,255,0.18)", marginTop: 1 },
  locationDescActive: { color: "rgba(162,155,255,0.4)" },

  filterChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.09)",
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    width: 100,
    padding: 100
  },
  filterChipActive: { backgroundColor: "rgba(108,99,255,0.2)", borderColor: "rgba(108,99,255,0.5)" },
  filterText: { color: "rgba(255,255,255,0.38)", fontSize: 13, fontWeight: "600", padding: 1 },
  filterTextActive: { color: "#C4BFFF" },

  // Card
  card: {
    backgroundColor: "#111119", borderRadius: 16, padding: 14, gap: 10,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.06)",
  },

  // Main row: avatar | info | actions
  mainRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  avatarWrapper: { position: "relative" },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#1e1e2e" },
  onlineDot: {
    width: 10, height: 10, borderRadius: 5,
    position: "absolute", bottom: 0, right: 0,
    borderWidth: 1.5, borderColor: "#111119",
  },

  centerInfo: { flex: 1, gap: 4 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  name: { color: "#ECECF4", fontSize: 14, fontWeight: "700", letterSpacing: -0.2 },
  age: { color: "rgba(255,255,255,0.28)", fontSize: 13 },
  mindsetIcon: { marginLeft: 3, fontSize: 13 },
  bio: { color: "rgba(255,255,255,0.35)", fontSize: 12, lineHeight: 17 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  vibePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  vibeText: { fontSize: 10, fontWeight: "600" },
  locationMeta: { color: "rgba(255,255,255,0.22)", fontSize: 10 },

  // Match bar + % inline
  matchRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  matchBarTrack: {
    flex: 1, height: 3,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 2, overflow: "hidden",
  },
  matchBarFill: { height: 3, borderRadius: 2 },
  matchPctPill: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 7, paddingVertical: 3,
    borderRadius: 6, borderWidth: 1,
  },
  matchDot: { width: 5, height: 5, borderRadius: 3 },
  matchPctText: { fontSize: 11, fontWeight: "700" },
  matchLabelText: { fontSize: 10, fontWeight: "500" },

  // Action column
  actionCol: { alignItems: "stretch", gap: 6, minWidth: 88 },

  followBtn: {
    paddingHorizontal: 10, paddingVertical: 7, borderRadius: 9,
    backgroundColor: "rgba(108,99,255,0.12)",
    borderWidth: 1, borderColor: "rgba(108,99,255,0.35)",
    alignItems: "center",
  },
  followBtnActive: {
    backgroundColor: "rgba(108,99,255,0.28)",
    borderColor: "rgba(108,99,255,0.65)",
  },
  followText: { color: "#A29BFF", fontSize: 11, fontWeight: "700" },
  followTextActive: { color: "#C4BFFF" },

  chatBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4,
    paddingHorizontal: 10, paddingVertical: 7, borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.1)",
  },
  chatIcon: { fontSize: 12 },
  chatLabel: { color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: "600" },

  // Divider
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.05)" },

  // Tags
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tag: {
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
  },
  tagMutual: {
    backgroundColor: "rgba(108,99,255,0.14)",
    borderColor: "rgba(108,99,255,0.38)",
  },
  tagText: { color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: "500" },
  tagTextMutual: { color: "#B8B2FF", fontWeight: "600" },
  hobbyTag: {
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.05)",
  },
  hobbyTagText: { color: "rgba(255,255,255,0.2)", fontSize: 11 },

  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  emptyText: { color: "rgba(255,255,255,0.5)", fontSize: 15, fontWeight: "700" },
  emptySubtext: { color: "rgba(255,255,255,0.2)", fontSize: 12 },
});