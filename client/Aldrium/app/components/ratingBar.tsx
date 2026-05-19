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


// ─── Color scale: 1=red → 10=green ───────────────────────────────────────────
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

// ─── RatingBar ────────────────────────────────────────────────────────────────

interface RatingBarProps {
  photoIndex: number;
  ratings: Record<number, number>;
  onRate: (photoIndex: number, rating: number) => void;
}

export const RatingBar: React.FC<RatingBarProps> = ({ photoIndex, ratings, onRate }) => {
  const selected = ratings[photoIndex];
  const scaleAnims = useRef(
    Array.from({ length: 10 }, () => new Animated.Value(1))
  ).current;

  const handlePress = (rating: number) => {
    Animated.sequence([
      Animated.timing(scaleAnims[rating - 1], {
        toValue: 1.5,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnims[rating - 1], {
        toValue: 1,
        useNativeDriver: true,
        damping: 8,
        stiffness: 220,
      }),
    ]).start();
    onRate(photoIndex, rating);
  };

  const TILE_SIZE = Math.floor((SCREEN_WIDTH - 32 - 45) / 10);

  return (
    <View style={ratingStyles.wrapper}>
      {/* Label row */}
      <View style={ratingStyles.labelRow}>
        {selected !== undefined ? (
          <>
            <Text style={[ratingStyles.scoreText, { color: RATING_COLORS[selected - 1] }]}>
              {selected}
              <Text style={ratingStyles.outOf}>/10</Text>
            </Text>
            <Text style={ratingStyles.emoji}>{getRatingEmoji(selected)}</Text>
            <Text style={ratingStyles.labelHint}>Tap to change</Text>
          </>
        ) : (
          <Text style={ratingStyles.labelPrompt}>Rate this photo</Text>
        )}
      </View>

      {/* Tiles */}
      <View style={ratingStyles.tilesRow}>
        {Array.from({ length: 10 }, (_, i) => {
          const rating = i + 1;
          const isFilled = selected !== undefined && rating <= selected;
          const isActive = selected === rating;

          return (
            <Animated.View
              key={rating}
              style={{ transform: [{ scale: scaleAnims[i] }] }}
            >
              <TouchableOpacity
                onPress={() => handlePress(rating)}
                activeOpacity={0.7}
                style={[
                  ratingStyles.tile,
                  {
                    width: TILE_SIZE,
                    height: TILE_SIZE,
                    backgroundColor: isFilled
                      ? RATING_COLORS[i]
                      : "rgba(255,255,255,0.08)",
                    borderColor: isFilled
                      ? RATING_COLORS[i]
                      : "rgba(255,255,255,0.2)",
                    borderWidth: isActive ? 2.5 : 1,
                    transform: [{ scale: isActive ? 1.1 : 1 }],
                  },
                ]}
              >
                <Text
                  style={[
                    ratingStyles.tileText,
                    { color: isFilled ? "#fff" : "rgba(255,255,255,0.4)" },
                  ]}
                >
                  {rating}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
};

const ratingStyles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: "rgba(0,0,0,0.72)",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.12)",
    marginBottom:50
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 6,
    minHeight: 22,
  },
  labelPrompt: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  scoreText: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  outOf: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255,255,255,0.4)",
  },
  emoji: {
    fontSize: 16,
  },
  labelHint: {
    color: "rgba(255,255,255,0.25)",
    fontSize: 11,
    fontWeight: "500",
    marginLeft: 4,
  },
  tilesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tile: {
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  tileText: {
    fontSize: 12,
    fontWeight: "700",
  },
});