import { ResizeMode, Video } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
const { width } = Dimensions.get("window");
const COVER_H = 220;
const GRID_SIZE = (width - 4) / 3;


import { getUserProfile, uploadProfileImg, saveImgToDB, followUser } from "../utils/api";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const USER_INITIAL = {
  name: "Alex Rivera",
  username: "@alexrivera",
  avatar: "https://i.pravatar.cc/300?img=47",
  cover: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800&q=80",
  bio: "Full-stack developer & tech enthusiast. Building things that matter. Passionate about AI, open source & clean code.",
  quote: "Code is poetry written for machines, read by humans.",
  location: "San Francisco, CA",
  website: "alexrivera.dev",
  joinedDate: "March 2024",
  isOnline: true,
  stats: { followers: 2840, following: 318, Rating: 5.6 },
  interests: ["Technology", "AI/ML", "Open Source", "Books", "Startups", "Cybersecurity"],
  photos: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&q=80",
    "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=300&q=80",
    "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=300&q=80",
    "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=300&q=80",
    "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=300&q=80",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=300&q=80",
    "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=300&q=80",
    "https://images.unsplash.com/photo-1537432376769-00f5c2f4c8d2?w=300&q=80",
    "https://images.unsplash.com/photo-1550439062-609e1531270e?w=300&q=80",
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isVideo(uri: string): boolean {
  if (!uri) return false;
  const lower = uri.toLowerCase();
  return (
    lower.includes(".mp4") ||
    lower.includes(".mov") ||
    lower.includes(".m4v") ||
    lower.includes(".avi") ||
    lower.includes(".webm") ||
    lower.includes("video")
  );
}

// ─── Video Cell ──────────────────────────────────────────────────────────────
// Tapping a video cell opens the full-screen viewer — same UX as images.
// Shows first frame as thumbnail with a centred ▶ play badge.

interface VideoCellProps {
  uri: string;
  cellStyle: any;
  onPress: () => void;
}

const VideoCell: React.FC<VideoCellProps> = ({ uri, cellStyle, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  return (
    <TouchableOpacity
      style={cellStyle}
      activeOpacity={1}
      onPress={onPress}
      onPressIn={() =>
        Animated.spring(scaleAnim, { toValue: 0.94, useNativeDriver: true, speed: 50 }).start()
      }
      onPressOut={() =>
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }).start()
      }
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: scaleAnim }] }]}>
        {/* First-frame thumbnail */}
        <Video
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          resizeMode={ResizeMode.COVER}
          shouldPlay={false}
          isMuted
          positionMillis={0}
        />

        {/* Dark scrim */}
        <View style={mediaStyles.videoScrim} />

        {/* Centred play circle */}
        <View style={mediaStyles.playCircle}>
          <Text style={mediaStyles.playTriangle}>▶</Text>
        </View>

        {/* VIDEO label top-left */}
        <View style={mediaStyles.videoBadge}>
          <Text style={mediaStyles.videoBadgeText}>VIDEO</Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

// ─── Media Cell ───────────────────────────────────────────────────────────────

interface MediaCellProps {
  uri: string;
  index: number;
  isLarge?: boolean;
  allPhotos: string[];
}

const MediaCell: React.FC<MediaCellProps> = ({ uri, index, isLarge, allPhotos }) => {
  const router = useRouter();
  const cellStyle = [mediaStyles.cell, isLarge && mediaStyles.cellLarge];

  const handlePress = () =>
    router.push({
      pathname: "/screen/phtotoViewer",
      params: { photos: JSON.stringify(allPhotos), initialIndex: index },
    });

  if (isVideo(uri)) {
    return <VideoCell uri={uri} cellStyle={cellStyle} onPress={handlePress} />;
  }

  return (
    <TouchableOpacity style={cellStyle} activeOpacity={0.85} onPress={handlePress}>
      <Image source={{ uri }} style={mediaStyles.cellImg} resizeMode="cover" />
      <View style={mediaStyles.imgOverlay} />
    </TouchableOpacity>
  );
};

const mediaStyles = StyleSheet.create({
  cell: {
    width: GRID_SIZE - 1.3,
    height: GRID_SIZE - 1.3,
    overflow: "hidden",
    borderRadius: 3,
    position: "relative",
  },
  cellLarge: {
    width: GRID_SIZE * 2 - 0.7,
    height: GRID_SIZE * 2 - 0.7,
  },
  cellImg: { width: "100%", height: "100%" },
  imgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(14,8,32,0.06)" },

  // Video thumbnail
  videoScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.32)",
  },
  playCircle: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -22,
    marginLeft: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  playTriangle: {
    color: "#fff",
    fontSize: 18,
    marginLeft: 3, // optical centering of ▶
  },
  videoBadge: {
    position: "absolute",
    top: 6,
    left: 6,
    backgroundColor: "rgba(107,63,255,0.85)",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  videoBadgeText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
});


// ─── Upload Menu ──────────────────────────────────────────────────────────────

interface UploadMenuProps {
  visible: boolean;
  onClose: () => void;
  onPickImage: () => void;
  onPickVideo: () => void;
  onTakePhoto: () => void;
}

function UploadMenu({ visible, onClose, onPickImage, onPickVideo, onTakePhoto }: UploadMenuProps) {
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, damping: 18, stiffness: 200, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 60, duration: 180, useNativeDriver: true }),
      ]).start(() => setMounted(false));
    }
  }, [visible]);

  if (!mounted) return null;

  const options = [
    { icon: "🖼️", label: "Upload Photo", sub: "Choose from gallery", onPress: onPickImage },
    { icon: "🎬", label: "Upload Video", sub: "Choose from gallery", onPress: onPickVideo },
    { icon: "📷", label: "Take Photo", sub: "Use your camera", onPress: onTakePhoto },
  ];

  return (
    <Animated.View style={[uploadStyles.backdrop, { opacity: backdropAnim }]}>
      <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
      <Animated.View style={[uploadStyles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={uploadStyles.handle} />
        <Text style={uploadStyles.title}>Add to Profile</Text>
        {options.map((opt, i) => (
          <TouchableOpacity
            key={i}
            style={[uploadStyles.row, i < options.length - 1 && uploadStyles.rowBorder]}
            onPress={() => { onClose(); setTimeout(opt.onPress, 220); }}
            activeOpacity={0.7}
          >
            <View style={uploadStyles.iconWrap}>
              <Text style={uploadStyles.icon}>{opt.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={uploadStyles.label}>{opt.label}</Text>
              <Text style={uploadStyles.sub}>{opt.sub}</Text>
            </View>
            <Text style={uploadStyles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
      </Animated.View>
    </Animated.View>
  );
}

const uploadStyles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
    zIndex: 200,
  },
  sheet: {
    backgroundColor: "#1A1130",
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 38 : 26,
    paddingTop: 16,
    borderTopWidth: 1, borderTopColor: "rgba(124,92,255,0.2)",
  },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.18)", marginBottom: 18 },
  title: { color: "#F4F0FF", fontSize: 17, fontWeight: "800", letterSpacing: 0.2, marginBottom: 16, fontFamily: Platform.OS === "ios" ? "Georgia" : "serif" },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 14, gap: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
  iconWrap: { width: 44, height: 44, borderRadius: 13, backgroundColor: "rgba(124,92,255,0.15)", borderWidth: 1, borderColor: "rgba(124,92,255,0.25)", alignItems: "center", justifyContent: "center" },
  icon: { fontSize: 20 },
  label: { color: "#F4F0FF", fontSize: 15, fontWeight: "700" },
  sub: { color: "rgba(255,255,255,0.32)", fontSize: 12, marginTop: 2 },
  arrow: { color: "rgba(255,255,255,0.25)", fontSize: 22 },
});

// ─── Avatar With Edit ─────────────────────────────────────────────────────────

function AvatarWithEdit({ uri, onPress }: { uri: string | null; onPress: () => void }) {
  const pressAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={() => Animated.spring(pressAnim, { toValue: 0.93, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true }).start()}
      onPress={onPress}
    >
      <Animated.View style={[styles.avatarRingOuter, { transform: [{ scale: pressAnim }] }]}>
        <Animated.View style={[styles.avatarPulseRing, { transform: [{ scale: pulseAnim }] }]} />

        <Image
          source={
            uri
              ? { uri }
              : { uri: "https://i.pravatar.cc/300?img=47" }
          }
          style={styles.avatarImage}
        />
        <View style={styles.avatarEditBadge}>
          <Text style={styles.avatarEditIcon}>✏️</Text>
        </View>
        <View style={styles.onlineDot} />
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function UploadToast({ message, visible }: { message: string; visible: boolean }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, damping: 16, stiffness: 200, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 20, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);
  return (
    <Animated.View style={[toastStyles.toast, { opacity, transform: [{ translateY }] }]}>
      <Text style={toastStyles.icon}>✅</Text>
      <Text style={toastStyles.text}>{message}</Text>
    </Animated.View>
  );
}

const toastStyles = StyleSheet.create({
  toast: {
    position: "absolute", bottom: 110, alignSelf: "center",
    backgroundColor: "#1A1130", borderRadius: 20,
    paddingHorizontal: 18, paddingVertical: 10,
    flexDirection: "row", alignItems: "center", gap: 8,
    borderWidth: 1, borderColor: "rgba(124,92,255,0.3)",
    shadowColor: "#7C5CFF", shadowOpacity: 0.3, shadowRadius: 12, elevation: 8, zIndex: 300,
  },
  icon: { fontSize: 16 },
  text: { color: "#F4F0FF", fontSize: 13, fontWeight: "600" },
});

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ value, label, delay }: { value: number; label: string; delay: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(10)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  const formatted = value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toString();
  return (
    <Animated.View style={[styles.statCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <Text style={styles.statValue}>{formatted}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
}

// ─── Interest Chip ────────────────────────────────────────────────────────────

function InterestChip({ label, delay }: { label: string; delay: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, delay, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 100, friction: 8, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.chip, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
      <Text style={styles.chipText}>{label}</Text>
    </Animated.View>
  );
}

// ─── Action Button ────────────────────────────────────────────────────────────

function ActionButton({ label, icon, primary, onPress, delay }: {
  label: string; icon: string; primary?: boolean; onPress?: () => void; delay: number;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, delay, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.actionBtnWrap, { opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale: pressAnim }] }]}>
      <TouchableOpacity
        style={[styles.actionBtn, primary ? styles.actionBtnPrimary : styles.actionBtnSecondary]}
        onPress={onPress}
        onPressIn={() => Animated.spring(pressAnim, { toValue: 0.95, tension: 200, friction: 10, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(pressAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start()}
        activeOpacity={1}
      >
        <Text style={styles.actionBtnIcon}>{icon}</Text>
        <Text style={[styles.actionBtnText, primary && styles.actionBtnTextPrimary]}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHead({ title }: { title: string }) {
  return (
    <View style={styles.sectionHead}>
      <View style={styles.sectionHeadLeft}>
        <View style={styles.sectionDot} />
        <Text style={styles.sectionHeadTitle}>{title}</Text>
      </View>
    </View>
  );
}

// ─── About Row ────────────────────────────────────────────────────────────────

function AboutRow({ icon, label, value, highlight }: {
  icon: string; label: string; value: string; highlight?: boolean;
}) {
  return (
    <View style={styles.aboutRow}>
      <View style={styles.aboutIconWrap}><Text style={styles.aboutIcon}>{icon}</Text></View>
      <View style={styles.aboutContent}>
        <Text style={styles.aboutLabel}>{label}</Text>
        <Text style={[styles.aboutValue, highlight && styles.aboutValueHighlight]}>{value}</Text>
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

import { userData } from "@/store/user";

export default function ProfileView() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const scrollY = useRef(new Animated.Value(0)).current;
  const masterFade = useRef(new Animated.Value(0)).current;
  const fabScale = useRef(new Animated.Value(0)).current;

  const [activeTab, setActiveTab] = useState<"photos" | "about">("photos");
  const [uploadMenuVisible, setUploadMenuVisible] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(USER_INITIAL.avatar);
  const [userName, setUserame] = useState<string | null>(USER_INITIAL.username)
  const [name, setName] = useState<string >(USER_INITIAL.name);
  const [followingCount, setFollowingCout] = useState<number>(0);
  const [followersCount, setFollowersCount] = useState<number>(0);
  const [interest, setInterest] = useState<string[] | null>(USER_INITIAL.interests);
  const [bio, setBio] = useState<string | null>(USER_INITIAL.bio)
  const [photos, setPhotos] = useState<string[]>(USER_INITIAL.photos);
  const [toastMessage, setToastMessage] = useState("");
  const [followed, setFollowed] = useState(false);
  const [userProfileId, setUserProfileId] = useState("");

  const [toastVisible, setToastVisible] = useState(false);
  const currentUserEmail = userData(s => s.user.email);
  console.log()
  console.log("current user", currentUserEmail)
  const userId = params.userId as string | undefined;
  const [flow, setFlow] = useState(false);

  // const user = params.query ? JSON.parse(params.query as string) : null;

  console.log("local params", userId);
  useEffect(() => {

    async function getUserprofileData() {

      const identifier = userId || currentUserEmail;

      if (!identifier) return;

      const response = await getUserProfile(identifier);
      console.log("--------------")
      console.log(response?.profile);

      const isFollowing = currentUserEmail && Array.isArray(response?.profile.followers)
        ? (response.profile.followers as string[]).includes(currentUserEmail)
        : false;
      setFlow(isFollowing);
      if (response?.success) {

        const profile = response.profile;
        console.log("followers", profile?.followers);
        setAvatar(profile?.profilePhotoURL || "");
        setName(profile?.email || "");
        setUserame(profile?.userName || "");
        setInterest(profile?.interests || []);
        setBio(profile?.bio || "");
        setFollowersCount(profile?.followersCount || 0);
        setFollowingCout(profile?.followingCount || 0);
        setUserProfileId(profile?.id)
      }
    }

    getUserprofileData();

    return () => {
      router.setParams({
        userId: undefined,
      });
    };

  }, [currentUserEmail, userId]);

  useFocusEffect(
    useCallback(() => {

      return () => {
        router.setParams({
          userId: "",
        });
      };

    }, [])
  );


  useEffect(() => {
    Animated.timing(masterFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    setTimeout(() => {
      Animated.spring(fabScale, { toValue: 1, damping: 14, stiffness: 180, useNativeDriver: true }).start();
    }, 600);
  }, []);



  const showToast = (msg: string) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  };

  const requestPermission = async (type: "camera" | "library") => {
    if (type === "camera") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === "granted";
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === "granted";
  };

  const handleChangeAvatar = async () => {
    const granted = await requestPermission("library");
    if (!granted) { Alert.alert("Permission needed", "Allow photo access to change your avatar."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
      showToast("Profile photo updated!");
    }


    const formData = new FormData();
    console.log("profile phot", result?.assets?.[0]?.uri)

    if (result.assets?.[0]) {
      formData.append("avatar", {
        uri: result.assets[0].uri,
        name: "profile.jpeg",
        type: "image/jpeg",
      } as any);
    }

    const fileName = result?.assets?.[0]?.uri?.split("/").pop() || "profile.jpeg";
    const contentType = result?.assets?.[0]?.mimeType || "image/jpeg";
    const credentail = { fileName, email: currentUserEmail, contentType }

    if (result?.assets?.[0]?.uri) {
      const imageResponse = await fetch(result?.assets?.[0]?.uri);
      const blob = await imageResponse.blob();
      const response = await uploadProfileImg(credentail);

      console.log("image response", response)
      if (response?.success) {
        const awsResponse = await fetch(response.url, {
          method: "PUT",
          body: blob,
          headers: {
            "Content-Type": contentType,
          },
        });

        console.log("aws", awsResponse)
        const saveImg = await saveImgToDB({ email: currentUserEmail });
        console.log("saveIMG", saveImg?.data.url)
        if (saveImg?.data?.url) {
          setAvatar(saveImg.data.url);
        }
      }
    };

  }

  const handlePickImage = async () => {
    const granted = await requestPermission("library");
    if (!granted) { Alert.alert("Permission needed", "Allow photo access to upload images."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true, quality: 0.85, selectionLimit: 10,
    });
    if (!result.canceled && result.assets.length > 0) {
      const uris = result.assets.map((a) => a.uri);
      setPhotos((prev) => [...uris, ...prev]);
      showToast(`${uris.length} photo${uris.length > 1 ? "s" : ""} added!`);
      setActiveTab("photos");
    }





  };

  const handlePickVideo = async () => {
    const granted = await requestPermission("library");
    if (!granted) { Alert.alert("Permission needed", "Allow photo access to upload videos."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos, quality: 1,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos((prev) => [result.assets[0].uri, ...prev]);
      showToast("Video added to profile!");
      setActiveTab("photos");
    }
  };

  const handleTakePhoto = async () => {
    const granted = await requestPermission("camera");
    if (!granted) { Alert.alert("Permission needed", "Allow camera access to take photos."); return; }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.85 });
    if (!result.canceled && result.assets[0]) {
      setPhotos((prev) => [result.assets[0].uri, ...prev]);
      showToast("Photo added to profile!");
      setActiveTab("photos");
    }
  };

  const coverTranslate = scrollY.interpolate({
    inputRange: [-100, 0, COVER_H], outputRange: [-30, 0, COVER_H * 0.4], extrapolate: "clamp",
  });
  const stickyHeaderOpacity = scrollY.interpolate({
    inputRange: [COVER_H - 60, COVER_H - 20], outputRange: [0, 1], extrapolate: "clamp",
  });
  const avatarScale = scrollY.interpolate({
    inputRange: [0, COVER_H * 0.5], outputRange: [1, 0.82], extrapolate: "clamp",
  });

  const follow = async () => {
    try {
      setFlow(!flow);
      const response = await followUser({ ownerId: currentUserEmail, targetUserId: name })
      console.log("response", response);

    } catch (error) {
      console.log("error", error)
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Sticky header */}
      <Animated.View style={[styles.stickyHeader, { opacity: stickyHeaderOpacity }]}>
        <TouchableOpacity style={styles.stickyBackBtn} onPress={() => router.back()}>
          <Text style={styles.stickyBackIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.stickyName}>{USER_INITIAL.name}</Text>
        <TouchableOpacity style={styles.stickyMoreBtn}>
          <Text style={styles.stickyMoreIcon}>⋯</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cover */}
        <View style={styles.coverContainer}>
          <Animated.View style={[styles.coverImageWrap, { transform: [{ translateY: coverTranslate }] }]}>
            <Image source={{ uri: USER_INITIAL.cover }} style={styles.coverImage} />
            <View style={styles.coverScrim} />
          </Animated.View>
          <TouchableOpacity style={styles.backFloatBtn} onPress={() => router.back()}>
            <View style={styles.backFloatBg}><Text style={styles.backFloatIcon}>‹</Text></View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreFloatBtn}>
            <View style={styles.backFloatBg}><Text style={styles.moreFloatIcon}>⋯</Text></View>
          </TouchableOpacity>
        </View>

        {/* Identity row */}
        <View style={styles.identitySection}>
          <Animated.View style={{ transform: [{ scale: avatarScale }] }}>
            <AvatarWithEdit uri={avatar} onPress={handleChangeAvatar} />
          </Animated.View>
          {
            currentUserEmail === name ? "" :
              <View style={styles.identityActions}>
                <ActionButton label={flow ? "Following" : "Follow"} icon="＋" primary delay={300} onPress={() => follow()} />
                <ActionButton label="Message" icon="✉" delay={360}
                  onPress={() => router.push({
                    pathname: "/screen/text/",
                    params: { id: userId, name: userName, avatar: avatar, online: "true" },
                  } as any)} />
                <TouchableOpacity style={styles.moreActionBtn}>
                  <Text style={styles.moreActionIcon}>⋯</Text>
                </TouchableOpacity>
              </View>
          }
        </View>

        {/* Bio */}
        <Animated.View style={[styles.bioSection, { opacity: masterFade }]}>
          <View style={styles.nameRow}>
            <Text style={styles.displayName}>{name}</Text>
            <View style={styles.verifiedBadge}><Text style={styles.verifiedIcon}>✓</Text></View>
          </View>
          <Text style={styles.usernameText}>{userName}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>📍</Text>
              <Text style={styles.metaText}>{USER_INITIAL.location}</Text>
            </View>
            <View style={styles.metaDot} />
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>🔗</Text>
              <Text style={[styles.metaText, styles.metaLink]}>{USER_INITIAL.website}</Text>
            </View>
          </View>
          <Text style={styles.bioText}>{bio}</Text>
          <View style={styles.quoteBox}>
            <Text style={styles.quoteMarkL}>"</Text>
            <Text style={styles.quoteText}>{USER_INITIAL.quote}</Text>
            <Text style={styles.quoteMarkR}>"</Text>
          </View>
        </Animated.View>

        {/* Stats */}
        <Animated.View style={[styles.statsRow, { opacity: masterFade }]}>
          <StatCard value={followersCount} label="Followers" delay={200} />
          <View style={styles.statDivider} />
          <StatCard value={followingCount} label="Following" delay={260} />
          <View style={styles.statDivider} />
          <StatCard value={USER_INITIAL.stats.Rating} label="Rating" delay={320} />
        </Animated.View>

        {/* Interests */}
        <Animated.View style={[styles.section, { opacity: masterFade }]}>
          <SectionHead title="Interests" />
          <View style={styles.chipsWrap}>
            {interest?.map((tag, i) => (
              <InterestChip key={tag} label={tag} delay={300 + i * 50} />
            ))}
          </View>
        </Animated.View>

        {/* Tab bar */}
        <Animated.View style={[styles.tabBar, { opacity: masterFade }]}>
          {(["photos", "about"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabBtnText, activeTab === tab && styles.tabBtnTextActive]}>
                {tab === "photos" ? `📷  Photos (${photos.length})` : "ℹ  About"}
              </Text>
              {activeTab === tab && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Photos / Videos Grid */}
        {activeTab === "photos" && (
          <Animated.View style={{ opacity: masterFade }}>
            <View style={styles.photoGrid}>

              {/* Add tile */}
              {
                currentUserEmail === name ?
                  <TouchableOpacity
                    style={[mediaStyles.cell, styles.addCell]}
                    activeOpacity={0.8}
                    onPress={() => setUploadMenuVisible(true)}
                  >

                    <View style={styles.addInner}>
                      <View style={styles.addIconWrap}>
                        <Text style={styles.addPlus}>＋</Text>
                      </View>
                      <Text style={styles.addLabel}>Add</Text>
                    </View>
                  </TouchableOpacity> : ""
              }

              {photos.map((uri, i) => (
                <MediaCell
                  key={`${uri}-${i}`}
                  uri={uri}
                  index={i}
                  isLarge={i === 0}
                  allPhotos={photos}
                />
              ))}
            </View>
          </Animated.View>
        )}

        {/* About */}
        {activeTab === "about" && (
          <Animated.View style={[styles.aboutSection, { opacity: masterFade }]}>
            <AboutRow icon="👤" label="Full Name" value={USER_INITIAL.name} />
            <AboutRow icon="📍" label="Location" value={USER_INITIAL.location} />
            <AboutRow icon="🔗" label="Website" value={USER_INITIAL.website} highlight />
            <AboutRow icon="📅" label="Joined" value={USER_INITIAL.joinedDate} />
            <AboutRow icon="💬" label="Status" value="Available to connect" />
          </Animated.View>
        )}

        <View style={{ height: 120 }} />
      </Animated.ScrollView>

      {/* FAB */}
      {
        currentUserEmail === name ?
          <Animated.View style={[styles.fab, { transform: [{ scale: fabScale }] }]}>
            <TouchableOpacity style={styles.fabBtn} onPress={() => setUploadMenuVisible(true)} activeOpacity={0.85}>
              <Text style={styles.fabIcon}>＋</Text>
              <Text style={styles.fabLabel}>Upload</Text>
            </TouchableOpacity>
          </Animated.View> : ""
      }

      {/* Upload menu */}
      <UploadMenu
        visible={uploadMenuVisible}
        onClose={() => setUploadMenuVisible(false)}
        onPickImage={handlePickImage}
        onPickVideo={handlePickVideo}
        onTakePhoto={handleTakePhoto}
      />

      {/* Toast */}
      <UploadToast message={toastMessage} visible={toastVisible} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0E0820" },
  scrollContent: { paddingBottom: 40 },

  stickyHeader: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 100,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingTop: Platform.OS === "ios" ? 54 : 36, paddingBottom: 12, paddingHorizontal: 16,
    backgroundColor: "#0E0820", borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)",
  },
  stickyBackBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.07)", justifyContent: "center", alignItems: "center" },
  stickyBackIcon: { color: "#F4F0FF", fontSize: 22, fontWeight: "300", lineHeight: 26, marginTop: -1 },
  stickyName: { color: "#F4F0FF", fontSize: 16, fontWeight: "700", fontFamily: Platform.OS === "ios" ? "Georgia" : "serif" },
  stickyMoreBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.07)", justifyContent: "center", alignItems: "center" },
  stickyMoreIcon: { color: "#F4F0FF", fontSize: 16 },

  coverContainer: { height: COVER_H, overflow: "hidden", position: "relative" },
  coverImageWrap: { width: "100%", height: COVER_H + 60, marginTop: -30 },
  coverImage: { width: "100%", height: "100%", resizeMode: "cover" },
  coverScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(14,8,32,0.35)" },
  backFloatBtn: { position: "absolute", top: Platform.OS === "ios" ? 56 : 38, left: 16 },
  moreFloatBtn: { position: "absolute", top: Platform.OS === "ios" ? 56 : 38, right: 16 },
  backFloatBg: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(0,0,0,0.4)", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", justifyContent: "center", alignItems: "center" },
  backFloatIcon: { color: "#fff", fontSize: 22, fontWeight: "300", lineHeight: 26, marginTop: -1 },
  moreFloatIcon: { color: "#fff", fontSize: 17 },

  identitySection: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 18, marginTop: -44, marginBottom: 4 },
  avatarRingOuter: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: "#0E0820", backgroundColor: "#0E0820", shadowColor: "#7C5CFF", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 14, elevation: 12, position: "relative" },
  avatarPulseRing: { position: "absolute", top: -5, left: -5, right: -5, bottom: -5, borderRadius: 50, borderWidth: 2, borderColor: "rgba(124,92,255,0.35)" },
  avatarImage: { width: "100%", height: "100%", borderRadius: 43 },
  avatarEditBadge: { position: "absolute", bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: "#6B3FFF", borderWidth: 2, borderColor: "#0E0820", alignItems: "center", justifyContent: "center" },
  avatarEditIcon: { fontSize: 12 },
  onlineDot: { position: "absolute", bottom: 3, right: 3, width: 14, height: 14, borderRadius: 7, backgroundColor: "#22D46E", borderWidth: 2.5, borderColor: "#0E0820" },

  identityActions: { flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 52 },
  actionBtnWrap: {},
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 11, paddingHorizontal: 14, height: 36, borderWidth: 1 },
  actionBtnPrimary: { backgroundColor: "#6B3FFF", borderColor: "#7C5CFF", shadowColor: "#6B3FFF", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.38, shadowRadius: 8, elevation: 5 },
  actionBtnSecondary: { backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.1)" },
  actionBtnIcon: { color: "rgba(255,255,255,0.75)", fontSize: 13 },
  actionBtnText: { color: "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: "600", letterSpacing: 0.2 },
  actionBtnTextPrimary: { color: "#FFFFFF" },
  moreActionBtn: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center" },
  moreActionIcon: { color: "rgba(255,255,255,0.55)", fontSize: 16 },

  bioSection: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 4 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  displayName: { color: "#F4F0FF", fontSize: 22, fontWeight: "800", fontFamily: Platform.OS === "ios" ? "Georgia" : "serif", letterSpacing: 0.2 },
  verifiedBadge: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#7C5CFF", justifyContent: "center", alignItems: "center" },
  verifiedIcon: { color: "#fff", fontSize: 11, fontWeight: "800" },
  usernameText: { color: "rgba(255,255,255,0.32)", fontSize: 14, marginBottom: 10, letterSpacing: 0.1 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaIcon: { fontSize: 12 },
  metaText: { color: "rgba(255,255,255,0.38)", fontSize: 12, fontWeight: "500" },
  metaLink: { color: "#9B7FFF" },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: "rgba(255,255,255,0.15)" },
  bioText: { color: "rgba(255,255,255,0.6)", fontSize: 14, lineHeight: 22, letterSpacing: 0.1, marginBottom: 14 },
  quoteBox: { backgroundColor: "rgba(124,92,255,0.07)", borderLeftWidth: 3, borderLeftColor: "#7C5CFF", borderRadius: 4, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 4, position: "relative" },
  quoteMarkL: { position: "absolute", top: -4, left: 8, fontSize: 32, color: "rgba(124,92,255,0.3)", fontFamily: Platform.OS === "ios" ? "Georgia" : "serif", lineHeight: 32 },
  quoteMarkR: { position: "absolute", bottom: -8, right: 8, fontSize: 32, color: "rgba(124,92,255,0.3)", fontFamily: Platform.OS === "ios" ? "Georgia" : "serif", lineHeight: 32 },
  quoteText: { color: "rgba(255,255,255,0.55)", fontSize: 13, fontStyle: "italic", lineHeight: 21, fontFamily: Platform.OS === "ios" ? "Georgia" : "serif", textAlign: "center", paddingHorizontal: 12 },

  statsRow: { flexDirection: "row", marginHorizontal: 18, marginTop: 18, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", paddingVertical: 16 },
  statCard: { flex: 1, alignItems: "center" },
  statValue: { color: "#F4F0FF", fontSize: 20, fontWeight: "800", fontFamily: Platform.OS === "ios" ? "Georgia" : "serif", letterSpacing: 0.2 },
  statLabel: { color: "rgba(255,255,255,0.28)", fontSize: 11, marginTop: 3, fontWeight: "600", letterSpacing: 0.5, textTransform: "uppercase", fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace" },
  statDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.07)", marginVertical: 4 },

  section: { marginTop: 22, paddingHorizontal: 18 },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  sectionHeadLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#7C5CFF" },
  sectionHeadTitle: { color: "rgba(255,255,255,0.38)", fontSize: 10, fontWeight: "700", letterSpacing: 2.5, textTransform: "uppercase", fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace" },

  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: "rgba(124,92,255,0.14)", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: "rgba(124,92,255,0.22)" },
  chipText: { color: "#B09EFF", fontSize: 13, fontWeight: "600", letterSpacing: 0.2 },

  tabBar: { flexDirection: "row", marginTop: 24, marginHorizontal: 18, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", padding: 4 },
  tabBtn: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 11, position: "relative" },
  tabBtnActive: { backgroundColor: "rgba(124,92,255,0.18)" },
  tabBtnText: { color: "rgba(255,255,255,0.28)", fontSize: 13, fontWeight: "600", letterSpacing: 0.2 },
  tabBtnTextActive: { color: "#C4B0FF", fontWeight: "700" },
  tabIndicator: { position: "absolute", bottom: 5, width: 20, height: 2, backgroundColor: "#7C5CFF", borderRadius: 2 },

  photoGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 14, gap: 2, paddingHorizontal: 2 },

  addCell: {
    backgroundColor: "rgba(124,92,255,0.08)", borderWidth: 1.5,
    borderColor: "rgba(124,92,255,0.3)", borderStyle: "dashed", borderRadius: 6,
    alignItems: "center", justifyContent: "center",
  },
  addInner: { alignItems: "center", gap: 4 },
  addIconWrap: { width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(124,92,255,0.25)", alignItems: "center", justifyContent: "center" },
  addPlus: { color: "#B09EFF", fontSize: 20, fontWeight: "300", lineHeight: 24 },
  addLabel: { color: "rgba(176,158,255,0.7)", fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },

  fab: { position: "absolute", bottom: Platform.OS === "ios" ? 36 : 24, right: 20, zIndex: 50 },
  fabBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#6B3FFF", borderRadius: 24, paddingHorizontal: 20, paddingVertical: 13, shadowColor: "#6B3FFF", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.5, shadowRadius: 14, elevation: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  fabIcon: { color: "#fff", fontSize: 18, fontWeight: "300", marginTop: -1 },
  fabLabel: { color: "#fff", fontSize: 14, fontWeight: "800", letterSpacing: 0.3 },

  aboutSection: { marginTop: 14, marginHorizontal: 18, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", overflow: "hidden" },
  aboutRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 14, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  aboutIconWrap: { width: 34, height: 34, borderRadius: 10, backgroundColor: "rgba(124,92,255,0.12)", justifyContent: "center", alignItems: "center" },
  aboutIcon: { fontSize: 16 },
  aboutContent: { flex: 1 },
  aboutLabel: { color: "rgba(255,255,255,0.28)", fontSize: 11, fontWeight: "700", letterSpacing: 1.5, textTransform: "uppercase", fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace", marginBottom: 3 },
  aboutValue: { color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: "500" },
  aboutValueHighlight: { color: "#9B7FFF" },
});