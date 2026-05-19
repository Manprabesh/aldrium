import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Animated,
    Dimensions,
    Platform,
    ScrollView,
    Modal,
    KeyboardAvoidingView,
    Keyboard,
    TouchableWithoutFeedback,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const RATING_COLORS = [
    "#FF3B30", "#FF5E30", "#FF7A00", "#FF9500",
    "#FFCC00", "#D4E600", "#A8D800", "#5AC800",
    "#34C759", "#00C853",
];

function getRatingEmoji(r: number) {
    if (r <= 3) return "😐";
    if (r <= 6) return "😊";
    if (r <= 8) return "🔥";
    return "⭐";
}

function getRatingLabel(r: number) {
    if (r <= 2) return "Poor";
    if (r <= 4) return "Fair";
    if (r <= 6) return "Good";
    if (r <= 8) return "Great";
    return "Excellent";
}

interface Comment {
    id: string;
    text: string;
    time: string;
}

interface SlideActionBarProps {
    photoIndex: number;
    ratings: Record<number, number>;
    comments: Record<number, Comment[]>;
    onRate: (photoIndex: number, rating: number) => void;
    onComment: (photoIndex: number, text: string) => void;
}

// ─── Comment Modal ─────────────────────────────────────────────────────────────
// Rendered as a true full-screen Modal so KeyboardAvoidingView works correctly.
// The modal sits above everything and the KAV has nothing fighting it.

interface CommentModalProps {
    visible: boolean;
    onClose: () => void;
    photoComments: Comment[];
    onSubmit: (text: string) => void;
}

const CommentModal: React.FC<CommentModalProps> = ({
    visible,
    onClose,
    photoComments,
    onSubmit,
}) => {
    const insets = useSafeAreaInsets();
    const [inputText, setInputText] = useState("");
    const inputRef = useRef<TextInput>(null);
    const scrollRef = useRef<ScrollView>(null);

    const handleSubmit = () => {
        const trimmed = inputText.trim();
        if (!trimmed) return;
        onSubmit(trimmed);
        setInputText("");
        // Scroll to bottom after new comment
        // setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    };
    // useEffect(() => {
    //     scrollRef.current?.scrollToEnd({ animated: true });
    // }, [photoComments]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            {/* Tap backdrop to dismiss */}
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={modalStyles.backdrop} />
            </TouchableWithoutFeedback>

            {/*
              ─── THE KEY FIX ────────────────────────────────────────────────────
              KeyboardAvoidingView inside a Modal works perfectly because the
              Modal renders in its own window — no FlatList, no parent scroll
              view, no competing layout. The KAV owns the whole modal stack.
              ────────────────────────────────────────────────────────────────────
            */}
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}  // "height" for Android
                style={modalStyles.kavWrapper}
                // keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 290}
            >
                <View style={[modalStyles.sheet, { paddingBottom: insets.bottom + 8 }]}>

                    {/* Handle bar */}
                    <View style={modalStyles.handle} />

                    {/* Header */}
                    <View style={modalStyles.sheetHeader}>
                        <Text style={modalStyles.sheetTitle}>Comments</Text>
                        <TouchableOpacity onPress={onClose} style={modalStyles.closeBtn}>
                            <Text style={modalStyles.closeBtnText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Comment list — flex: 1 so it shrinks when keyboard appears */}
                    {photoComments.length === 0 ? (
                        <View style={[modalStyles.emptyState, { flex: 1 }]}>
                            <Text style={modalStyles.emptyText}>No comments yet.</Text>
                            <Text style={modalStyles.emptySubtext}>Be the first to comment!</Text>
                        </View>
                    ) : (
                        <ScrollView
                            ref={scrollRef}
                            style={[modalStyles.commentList, { flex: 1 }]}  // ← flex: 1 is critical
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {photoComments.map((c) => (
                                <View key={c.id} style={modalStyles.commentRow}>
                                    <View style={modalStyles.avatar}>
                                        <Text style={modalStyles.avatarText}>
                                            {c.text[0].toUpperCase()}
                                        </Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={modalStyles.commentText}>{c.text}</Text>
                                        <Text style={modalStyles.commentTime}>{c.time}</Text>
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    )}

                    {/* Input — outside ScrollView, anchored at bottom */}
                    <View style={modalStyles.inputRow}>
                        <TextInput
                            ref={inputRef}
                            value={inputText}
                            onChangeText={setInputText}
                            placeholder="Write a comment…"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            style={modalStyles.textInput}
                            returnKeyType="send"
                            onSubmitEditing={handleSubmit}
                            blurOnSubmit={true}
                            autoFocus
                            multiline={false}
                        />
                        <TouchableOpacity
                            onPress={handleSubmit}
                            activeOpacity={0.75}
                            style={[
                                modalStyles.sendBtn,
                                {
                                    backgroundColor:
                                        inputText.trim().length > 0
                                            ? "#0A84FF"
                                            : "rgba(255,255,255,0.1)",
                                },
                            ]}
                        >
                            <Text style={modalStyles.sendIcon}>↑</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

// ─── SlideActionBar ────────────────────────────────────────────────────────────

const SlideActionBar: React.FC<SlideActionBarProps> = ({
    photoIndex,
    ratings,
    comments,
    onRate,
    onComment,
}) => {
    const selected = ratings[photoIndex];
    const photoComments: Comment[] = comments[photoIndex] ?? [];
    const [modalVisible, setModalVisible] = useState(false);

    const scaleAnims = useRef(
        Array.from({ length: 10 }, () => new Animated.Value(1))
    ).current;

    const handleRate = (rating: number) => {
        Animated.sequence([
            Animated.timing(scaleAnims[rating - 1], {
                toValue: 1.5, duration: 80, useNativeDriver: true,
            }),
            Animated.spring(scaleAnims[rating - 1], {
                toValue: 1, useNativeDriver: true, damping: 8, stiffness: 220,
            }),
        ]).start();
        onRate(photoIndex, rating);
    };

    const TILE_SIZE = Math.floor((SCREEN_WIDTH - 24 - 9 * 3) / 10);

    return (
        <>
            <View style={styles.container}>

                {/* ── ROW 1: Rating (left) + Comment trigger (right) ── */}
                <View style={styles.topRow}>

                    {/* LEFT: Rating display */}
                    <View style={styles.ratingDisplay}>
                        <Text style={styles.starIcon}>★</Text>
                        {selected !== undefined ? (
                            <View style={styles.ratingTextGroup}>
                                <Text style={[styles.ratingScore, { color: RATING_COLORS[selected - 1] }]}>
                                    {selected}
                                    <Text style={styles.ratingOutOf}>/10</Text>
                                </Text>
                                <Text style={styles.ratingLabel}>{getRatingLabel(selected)}</Text>
                                <Text style={styles.ratingEmoji}>{getRatingEmoji(selected)}</Text>
                            </View>
                        ) : (
                            <Text style={styles.ratingPrompt}>Tap to rate</Text>
                        )}
                    </View>

                    <View style={styles.verticalSep} />

                    {/* RIGHT: Comment trigger — opens Modal */}
                    <TouchableOpacity
                        style={styles.commentDisplay}
                        onPress={() => setModalVisible(true)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.commentLeft}>
                            <Text style={styles.commentIcon}>💬</Text>
                            <View>
                                <Text style={styles.commentCount}>
                                    {photoComments.length > 0
                                        ? `${photoComments.length} comment${photoComments.length > 1 ? "s" : ""}`
                                        : "No comments yet"}
                                </Text>
                                {photoComments.length > 0 ? (
                                    <Text style={styles.commentLatest} numberOfLines={1}>
                                        {photoComments[photoComments.length - 1].text}
                                    </Text>
                                ) : (
                                    <Text style={styles.commentLatest}>Tap to add one</Text>
                                )}
                            </View>
                        </View>
                        <View style={styles.chevronWrap}>
                            <Text style={styles.chevron}>▸</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* ── Separator ── */}
                <View style={styles.horizontalSep} />

                {/* ── ROW 2: Full-width rating bar ── */}
                <View style={styles.ratingBarRow}>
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
                                    onPress={() => handleRate(rating)}
                                    activeOpacity={0.7}
                                    style={[
                                        styles.tile,
                                        {
                                            width: TILE_SIZE,
                                            height: TILE_SIZE + 4,
                                            backgroundColor: isFilled
                                                ? RATING_COLORS[i]
                                                : "rgba(255,255,255,0.07)",
                                            borderColor: isActive
                                                ? RATING_COLORS[i]
                                                : isFilled
                                                    ? RATING_COLORS[i]
                                                    : "rgba(255,255,255,0.15)",
                                            borderWidth: isActive ? 2 : 1,
                                            borderBottomWidth: isActive ? 3 : 1,
                                        },
                                    ]}
                                >
                                    <Text style={[
                                        styles.tileText,
                                        {
                                            color: isFilled ? "#fff" : "rgba(255,255,255,0.3)",
                                            fontSize: TILE_SIZE > 26 ? 13 : 11,
                                        },
                                    ]}>
                                        {rating}
                                    </Text>
                                </TouchableOpacity>
                            </Animated.View>
                        );
                    })}
                </View>

            </View>

            {/* Comment modal — renders outside the FlatList hierarchy */}
            <CommentModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                photoComments={photoComments}
                onSubmit={(text) => onComment(photoIndex, text)}
            />
        </>
    );
};

// ─── Modal Styles ──────────────────────────────────────────────────────────────

const modalStyles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.55)",
    },
    kavWrapper: {
        flex: 1,
        justifyContent: "flex-end",
        //  justifyContent: "space-between"
    },
    sheet: {
        backgroundColor: "#1a1a1a",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 16,
        paddingTop: 12,
        maxHeight: "70%",
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "rgba(255,255,255,0.1)",
        flex: 1,
        // justifyContent: "space-between"

    },
    handle: {
        alignSelf: "center",
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: "rgba(255,255,255,0.2)",
        marginBottom: 14,
    },
    sheetHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 14,
    },
    sheetTitle: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 0.2,
    },
    closeBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "rgba(255,255,255,0.1)",
        alignItems: "center",
        justifyContent: "center",
    },
    closeBtnText: {
        color: "rgba(255,255,255,0.6)",
        fontSize: 12,
        fontWeight: "700",
    },
    emptyState: {
        alignItems: "center",
        paddingVertical: 32,
        gap: 6,
    },
    emptyText: {
        color: "rgba(255,255,255,0.5)",
        fontSize: 15,
        fontWeight: "600",
    },
    emptySubtext: {
        color: "rgba(255,255,255,0.25)",
        fontSize: 13,
    },
    commentList: {
        // maxHeight: 280,
         flex: 1,  
        marginBottom: 12,
    },
    commentRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        marginBottom: 14,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "rgba(255,255,255,0.12)",
        alignItems: "center",
        justifyContent: "center",
    },
    avatarText: {
        color: "#fff",
        fontSize: 13,
        fontWeight: "700",
    },
    commentText: {
        color: "rgba(255,255,255,0.85)",
        fontSize: 14,
        lineHeight: 20,
    },
    commentTime: {
        color: "rgba(255,255,255,0.28)",
        fontSize: 11,
        marginTop: 3,
    },
    inputRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingTop: 8,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "rgba(255,255,255,0.1)",
    },
    textInput: {
        flex: 1,
        height: 42,
        backgroundColor: "rgba(255,255,255,0.08)",
        borderRadius: 21,
        paddingHorizontal: 16,
        color: "#fff",
        fontSize: 14,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(255,255,255,0.15)",
    },
    sendBtn: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: "center",
        justifyContent: "center",
    },
    sendIcon: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "800",
        marginTop: -2,
    },
});

// ─── Action Bar Styles ─────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        backgroundColor: "rgba(10,10,10,0.92)",
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "rgba(255,255,255,0.1)",
        paddingTop: 10,
        paddingBottom: 14,
        paddingHorizontal: 12,
        gap: 10,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "stretch",
        minHeight: 44,
    },
    ratingDisplay: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingRight: 10,
    },
    starIcon: { fontSize: 18, color: "rgba(255,255,255,0.5)" },
    ratingTextGroup: { flexDirection: "row", alignItems: "center", gap: 5 },
    ratingScore: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
    ratingOutOf: { fontSize: 13, fontWeight: "500", color: "rgba(255,255,255,0.35)" },
    ratingLabel: { fontSize: 12, color: "rgba(255,255,255,0.45)", fontWeight: "500" },
    ratingEmoji: { fontSize: 16 },
    ratingPrompt: { color: "rgba(255,255,255,0.3)", fontSize: 13, fontWeight: "500" },
    verticalSep: {
        width: StyleSheet.hairlineWidth,
        backgroundColor: "rgba(255,255,255,0.12)",
        alignSelf: "stretch",
        marginVertical: 2,
    },
    commentDisplay: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingLeft: 10,
    },
    commentLeft: { flexDirection: "row", alignItems: "center", gap: 7, flex: 1 },
    commentIcon: { fontSize: 18 },
    commentCount: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontWeight: "600" },
    commentLatest: { color: "rgba(255,255,255,0.35)", fontSize: 11, marginTop: 1 },
    chevronWrap: {
        width: 22, height: 22, borderRadius: 11,
        backgroundColor: "rgba(255,255,255,0.08)",
        alignItems: "center", justifyContent: "center",
    },
    chevron: { color: "rgba(255,255,255,0.5)", fontSize: 11 },
    horizontalSep: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: "rgba(255,255,255,0.08)",
    },
    ratingBarRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 50 },
    tile: { borderRadius: 7, alignItems: "center", justifyContent: "center" },
    tileText: { fontWeight: "700" },
});

export default SlideActionBar;