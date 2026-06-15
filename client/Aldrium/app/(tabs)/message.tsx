import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Image,
  TextInput,
  Platform,
  StatusBar,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { io } from "socket.io-client";

const { width } = Dimensions.get("window");
const socket = io(
  "http://10.221.212.191:3000",
  {
    transports: ["websocket"],
  }
);

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const USERS = [
  {
    id: "1",
    name: "Aria Patel",
    username: "ariapatel",
    avatar: "https://i.pravatar.cc/150?img=47",
    lastMessage: "That sounds amazing! When are you free?",
    time: "2m",
    unread: 3,
    // online: true,
  },
  {
    id: "6a171463f7488e363b0d8554",
    name: "Akash",
    username: "akash",
    avatar: "https://i.pravatar.cc/150?img=47",
    lastMessage: "That sounds amazing! When are you free?",
    time: "2m",
    unread: 3,
    online: true,

  },
  {
    id: "6a17150ff7488e363b0d8555",
    name: "manprabesh",
    username: "manprabesh",
    avatar: "https://i.pravatar.cc/150?img=47",
    lastMessage: "That sounds amazing! When are you free?",
    time: "2m",
    unread: 3,
    online: true,
  },
  {
    id: "2",
    name: "Marcus Lee",
    username: "marcuslee",
    avatar: "https://i.pravatar.cc/150?img=11",
    lastMessage: "Just sent you the files 📎",
    time: "18m",
    unread: 0,
    // online: true,
  },
  {
    id: "3",
    name: "Sofia Reyes",
    username: "sofiareyes",
    avatar: "https://i.pravatar.cc/150?img=23",
    lastMessage: "Haha yes exactly!! 😂",
    time: "1h",
    unread: 1,
    online: false,
  },
  {
    id: "4",
    name: "Elijah Brooks",
    username: "elijahbrooks",
    avatar: "https://i.pravatar.cc/150?img=15",
    lastMessage: "Can we reschedule to tomorrow?",
    time: "3h",
    unread: 0,
    online: false,
  },
  {
    id: "5",
    name: "Nina Kova",
    username: "ninakova",
    avatar: "https://i.pravatar.cc/150?img=44",
    lastMessage: "Loved the idea, let's do it 🚀",
    time: "5h",
    unread: 2,
    online: true,
  },
  {
    id: "6",
    name: "Dev Sharma",
    username: "devsharma",
    avatar: "https://i.pravatar.cc/150?img=12",
    lastMessage: "The PR is ready for review",
    time: "Yesterday",
    unread: 0,
    online: false,
  },
  {
    id: "7",
    name: "Zara Ellis",
    username: "zaraellis",
    avatar: "https://i.pravatar.cc/150?img=32",
    lastMessage: "See you at the meetup!",
    time: "Yesterday",
    unread: 0,
    online: false,
  },
  {
    id: "8",
    name: "Kenji Mori",
    username: "kenjimori",
    avatar: "https://i.pravatar.cc/150?img=53",
    lastMessage: "Thanks for the intro 🙏",
    time: "Mon",
    unread: 0,
    online: false,
  },
];


// ─── Active Story Row ─────────────────────────────────────────────────────────

function ActiveStories() {
  const onlineUsers = USERS.filter((u) => u.online);
  return (
    <View style={styles.storiesContainer}>
      <FlatList
        data={onlineUsers}
        keyExtractor={(u) => u.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.storiesContent}
        renderItem={({ item, index }) => {
          const delay = index * 60;
          return (
            <TouchableOpacity style={styles.storyItem} activeOpacity={0.8}>
              <View style={styles.storyRing}>
                <Image source={{ uri: item.avatar }} style={styles.storyAvatar} />
              </View>
              <View style={styles.storyOnlineDot} />
              <Text style={styles.storyName} numberOfLines={1}>
                {item.name.split(" ")[0]}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

// ─── Message Row ──────────────────────────────────────────────────────────────

function MessageRow({
  item,
  index,
  onPress,
}: {
  item: (typeof USERS)[0];
  index: number;
  onPress: () => void;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 320,
        delay: index * 55,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 75,
        friction: 12,
        delay: index * 55,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onPressIn = () =>
    Animated.spring(pressAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(pressAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }, { scale: pressAnim }],
      }}
    >
      <TouchableOpacity
        style={styles.messageRow}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        {/* Avatar */}
        <View style={styles.avatarWrapper}>
          <Image source={{ uri: item.avatar }} style={styles.avatar} />
          {item.online && <View style={styles.onlineDot} />}
        </View>

        {/* Text content */}
        <View style={styles.messageContent}>
          <View style={styles.messageTopRow}>
            <Text style={[styles.senderName, item.unread > 0 && styles.senderNameBold]}>
              {item.name}
            </Text>
            <Text style={[styles.timeText, item.unread > 0 && styles.timeTextUnread]}>
              {item.time}
            </Text>
          </View>
          <View style={styles.messageBottomRow}>
            <Text
              style={[styles.lastMessage, item.unread > 0 && styles.lastMessageUnread]}
              numberOfLines={1}
            >
              {item.lastMessage}
            </Text>
            {item.unread > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadCount}>{item.unread}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
      <View style={styles.divider} />
    </Animated.View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
import { userData } from "@/store/user";
export default function MessagesInbox() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const headerFade = useRef(new Animated.Value(0)).current;
  const currentUserId = userData((s) => s.user.id);

  useEffect(() => {

    Animated.timing(headerFade, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    socket.on("connect", () => {
      console.log(
        "SOCKET CONNECTED:",
        socket.id
      );
    });

    socket.on(
      "connect_error",
      (err) => {
        console.log(
          "SOCKET ERROR:",
          err.message
        );
      }
    );

    // register user
    socket.emit(
      "register",
      currentUserId
    );

    // receive private message
    socket.on(
      "private_message",
      (data: any) => {

        console.log(
          "NEW MESSAGE:",
          data
        );

      }
    );

    // online users
    socket.on(
      "online_users",
      (users) => {

        console.log(
          "ONLINE:",
          users
        );

      }
    );

    // typing
    socket.on(
      "typing",
      (data) => {

        console.log(
          "TYPING:",
          data
        );

      }
    );

    return () => {

      socket.off("private_message");

      socket.off("online_users");

      socket.off("typing");

    };

  }, []);

  useEffect(() => {

  }, [])
  const filtered = USERS.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Background */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerFade }]}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Messages</Text>
          <TouchableOpacity style={styles.composeBtn}>
            <Text style={styles.composeIcon}>✏</Text>
          </TouchableOpacity>
        </View>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search conversations..."
            placeholderTextColor="rgba(255,255,255,0.22)"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={styles.searchClear}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Active now stories */}
      {search.length === 0 && (
        <Animated.View style={{ opacity: headerFade }}>
          <Text style={styles.sectionLabel}>Active Now</Text>
          <ActiveStories />
        </Animated.View>
      )}

      {/* Messages label */}
      <Text style={styles.sectionLabel}>
        {search.length > 0 ? `Results for "${search}"` : "Recent"}
      </Text>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(u) => u.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <MessageRow
            item={item}
            index={index}
            onPress={() =>
              router.push({
                pathname: "/screen/text/",
                params: { id: item.id, name: item.name, avatar: item.avatar, online: item.online ? "true" : "false" },
              } as any)
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>No conversations found</Text>
          </View>
        }
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0E0820" },

  bgTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 220,
    backgroundColor: "#2A1268",
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    opacity: 0.75,
  },
  bgBottom: {
    position: "absolute",
    top: 180,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#0E0820",
  },

  // Header
  header: {
    paddingTop: Platform.OS === "ios" ? 58 : 40,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  headerTitle: {
    color: "#F4F0FF",
    fontSize: 26,
    fontWeight: "800",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    letterSpacing: 0.2,
  },
  composeBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(124,92,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(124,92,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  composeIcon: {
    color: "#A98BFF",
    fontSize: 16,
  },

  // Search
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchIcon: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 18,
    lineHeight: 22,
  },
  searchInput: {
    flex: 1,
    color: "#EDE9FF",
    fontSize: 15,
    padding: 0,
  },
  searchClear: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 13,
    padding: 4,
  },

  // Section label
  sectionLabel: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    textTransform: "uppercase",
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    marginLeft: 20,
    marginTop: 18,
    marginBottom: 8,
  },

  // Stories
  storiesContainer: { marginBottom: 4 },
  storiesContent: { paddingHorizontal: 16, gap: 16 },
  storyItem: { alignItems: "center", width: 62 },
  storyRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    padding: 2.5,
    borderWidth: 2,
    borderColor: "#7C5CFF",
  },
  storyAvatar: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
  },
  storyOnlineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#22D46E",
    borderWidth: 2,
    borderColor: "#0E0820",
    position: "absolute",
    bottom: 18,
    right: 1,
  },
  storyName: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 11,
    marginTop: 5,
    fontWeight: "500",
    textAlign: "center",
  },

  // List
  listContent: { paddingHorizontal: 0, paddingBottom: 100 },

  // Message row
  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 13,
    gap: 14,
  },
  avatarWrapper: { position: "relative" },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(124,92,255,0.2)",
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: "#22D46E",
    borderWidth: 2.5,
    borderColor: "#0E0820",
  },
  messageContent: { flex: 1 },
  messageTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  senderName: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 15,
    fontWeight: "500",
  },
  senderNameBold: {
    color: "#F4F0FF",
    fontWeight: "700",
  },
  timeText: {
    color: "rgba(255,255,255,0.22)",
    fontSize: 12,
  },
  timeTextUnread: {
    color: "#7C5CFF",
    fontWeight: "600",
  },
  messageBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lastMessage: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 13,
    flex: 1,
    marginRight: 8,
  },
  lastMessageUnread: {
    color: "rgba(255,255,255,0.65)",
    fontWeight: "500",
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#7C5CFF",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  unreadCount: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginLeft: 88,
    marginRight: 20,
  },

  // Empty state
  emptyState: {
    alignItems: "center",
    marginTop: 60,
    gap: 12,
  },
  emptyIcon: { fontSize: 42 },
  emptyText: {
    color: "rgba(255,255,255,0.25)",
    fontSize: 14,
    fontWeight: "500",
  },
});