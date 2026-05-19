import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Image,
  FlatList,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  StatusBar,
  Text,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
import { RatingBar } from "../components/ratingBar";
import SlideActionBar from "../components/slideActionBar";
// ─── PhotoViewerScreen ────────────────────────────────────────────────────────

interface Comment {
  id: string;
  text: string;
  time: string;
}

const RATING_COLORS = [
  "#FF3B30", "#FF5E30", "#FF7A00", "#FF9500",
  "#FFCC00", "#D4E600", "#A8D800", "#5AC800",
  "#34C759", "#00C853",
];

const RATING_EMOJI: Record<string, string> = {
  low: "😐", mid: "😊", high: "🔥", top: "⭐",
};
function getRatingEmoji(r: number) {
  if (r <= 3) return RATING_EMOJI.low;
  if (r <= 6) return RATING_EMOJI.mid;
  if (r <= 8) return RATING_EMOJI.high;
  return RATING_EMOJI.top;
}


export default function PhotoViewerScreen() {
  const params = useLocalSearchParams();
  const parsedPhotos =
    typeof params.photos === "string"
      ? JSON.parse(params.photos)
      : params.photos;
      console.log("---------");
      console.log("parsed photos",parsedPhotos);

  const photos: string[] = parsedPhotos;
  console.log("photoss",photos);
  const initialIndex: number = params?.initialIndex
    ? parseInt(params.initialIndex as string, 10)
    : 0;

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const flatListRef = useRef<FlatList<string>>(null);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const headerOpacity = useRef(new Animated.Value(1)).current;
  const [headerVisible, setHeaderVisible] = useState(true);
  const [ratings, setRatings] = useState<Record<number, number>>({});

  const handleRate = useCallback((photoIndex: number, rating: number) => {
    setRatings((prev) => ({ ...prev, [photoIndex]: rating }));
  }, []);

  const onListReady = useCallback(() => {
    if (initialIndex > 0) {
      flatListRef.current?.scrollToIndex({ index: initialIndex, animated: false });
    }
  }, [initialIndex]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: any[] }) => {
      if (viewableItems.length > 0) {
        setCurrentIndex(viewableItems[0].index ?? 0);
      }
    },
    []
  );


    const [comments, setComments] = useState<Record<number, Comment[]>>({});

    const handleComment = useCallback((photoIndex: number, text: string) => {
      console.log("comment",text);
      const now = new Date();

      const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setComments((prev) => ({
        ...prev,
        [photoIndex]: [
          ...(prev[photoIndex] ?? []),
          { id: Date.now().toString(), text, time },
        ],
      }));
    }, []);

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  const toggleHeader = () => {
    const toValue = headerVisible ? 0 : 1;
    Animated.timing(headerOpacity, { toValue, duration: 200, useNativeDriver: true }).start();
    setHeaderVisible(!headerVisible);
  };

  const renderItem = ({ item, index }: { item: string; index: number }) => {
    const myRating = ratings[index];
    return (
      <View style={styles.slide}>
        {/* Image area */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={toggleHeader}
          style={styles.imageContainer}
        >
          <Image source={{ uri: item }} style={styles.fullImage} resizeMode="contain" />

          {/* Floating rating pill on image */}
          {myRating !== undefined && (
            <Animated.View
              style={[
                styles.ratingPill,
                { backgroundColor: RATING_COLORS[myRating - 1], opacity: headerOpacity },
              ]}
            >
              <Text style={styles.ratingPillNumber}>{myRating}</Text>
              <Text style={styles.ratingPillEmoji}>{getRatingEmoji(myRating)}</Text>
            </Animated.View>
          )}
        </TouchableOpacity>

        {/* Rating bar pinned to bottom of each slide */}
        {/* <RatingBar photoIndex={index} ratings={ratings} onRate={handleRate} /> */}
        <SlideActionBar
          photoIndex={index}
          ratings={ratings}
          comments={comments}
          onRate={handleRate}
          onComment={handleComment}
        />
      </View>
    );
  };

  const getItemLayout = (_: any, index: number) => ({
    length: SCREEN_HEIGHT,
    offset: SCREEN_HEIGHT * index,
    index,
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* Floating header */}
      <Animated.View
        style={[styles.header, { paddingTop: insets.top + 8, opacity: headerOpacity }]}
        pointerEvents={headerVisible ? "auto" : "none"}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.counter}>
          {currentIndex + 1} / {parsedPhotos.length}
        </Text>
        <View style={{ width: 36 }} />
      </Animated.View>

      {/* Vertical paging list */}
      <FlatList
        ref={flatListRef}
        data={parsedPhotos}
        keyExtractor={(_, i) => String(i)}
        renderItem={renderItem}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onLayout={onListReady}
        getItemLayout={getItemLayout}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        initialScrollIndex={initialIndex}
        decelerationRate="fast"
        snapToInterval={SCREEN_HEIGHT}
        snapToAlignment="start"
      />

      {/* Dots */}
      <Animated.View
        style={[styles.dotsContainer, { paddingBottom: insets.bottom + 12, opacity: headerOpacity }]}
        pointerEvents="none"
      >
        {parsedPhotos.slice(0, 10).map((_: string, i: number) => (
          <View key={i} style={[styles.dot, i === currentIndex % 10 && styles.dotActive]} />
        ))}
      </Animated.View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  slide: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    flexDirection: "column",
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: SCREEN_WIDTH,
    height: "100%",
  },
  ratingPill: {
    position: "absolute",
    top: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 8,
  },
  ratingPillNumber: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
  ratingPillEmoji: {
    fontSize: 13,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  backButton: { width: 36, height: 36, justifyContent: "center", alignItems: "center" },
  backArrow: { color: "#fff", fontSize: 36, lineHeight: 36, fontWeight: "300", marginTop: -4 },
  counter: { color: "#fff", fontSize: 15, fontWeight: "600", letterSpacing: 0.5 },
  dotsContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.4)" },
  dotActive: { backgroundColor: "#fff", width: 8, height: 8, borderRadius: 4 },
});

