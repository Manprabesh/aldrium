import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    Alert,
    Animated,
    Dimensions,
    Image,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { createProfile } from "../utils/api";


//-----------Zustand-------------
import { setProfile, userData } from "@/store/user";

const { width } = Dimensions.get("window");
const COVER_HEIGHT = 200;

// ─── Floating Label Input ─────────────────────────────────────────────────────

function FloatingInput({
    label,
    value,
    onChangeText,
    multiline = false,
    maxLength,
    placeholder,
    delay = 0,
}: {
    label: string;
    value: string;
    onChangeText: (t: string) => void;
    multiline?: boolean;
    maxLength?: number;
    placeholder?: string;
    delay?: number;
}) {
    const [focused, setFocused] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(12)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
            Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 10, delay, useNativeDriver: true }),
        ]).start();
    }, []);

    return (
        <Animated.View style={[styles.inputBlock, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={styles.inputLabel}>{label}</Text>
            <View style={[styles.inputWrap, focused && styles.inputWrapFocused, multiline && styles.inputWrapMulti]}>
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    multiline={multiline}
                    maxLength={maxLength}
                    style={[styles.textInput, multiline && styles.textInputMulti]}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                />
                {maxLength && (
                    <Text style={styles.charCount}>
                        {value.length}/{maxLength}
                    </Text>
                )}
            </View>
        </Animated.View>
    );
}

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ title, delay = 0 }: { title: string; delay?: number }) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }).start();
    }, []);
    return (
        <Animated.View style={[styles.sectionHeader, { opacity: fadeAnim }]}>
            <View style={styles.sectionDot} />
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.sectionLine} />
        </Animated.View>
    );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
import { saveImgToDB, uploadProfileImg } from "../utils/api";

export default function ProfileSetup() {
    const router = useRouter();

    const [coverPhoto, setCoverPhoto] = useState<string | null>(null);
    const [profilePhoto, setProfilePhoto] = useState<string | null>("");
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [bio, setBio] = useState("sdsdsds");
    const [quote, setQuote] = useState("");
    const [location, setLocation] = useState("");
    const [website, setWebsite] = useState("");
    const [mimeType, setMimeType] = useState<string>("")
    // Animations
    const headerFade = useRef(new Animated.Value(0)).current;
    const contentSlide = useRef(new Animated.Value(30)).current;
    const contentFade = useRef(new Animated.Value(0)).current;
    const profileRingScale = useRef(new Animated.Value(0.7)).current;
    const userId = userData((s) => s.user.email);
    console.log("user id",userId)

    useEffect(() => {
        Animated.sequence([
            Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.parallel([
                Animated.timing(contentFade, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(contentSlide, { toValue: 0, tension: 55, friction: 10, useNativeDriver: true }),
                Animated.spring(profileRingScale, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }),
            ]),
        ]).start();
    }, []);
    const readProfile = setProfile((s) => s.profile);
    const updateProfile = setProfile((s) => s.saveProfile);
    const setId = userData((s) => s.setUser);

    const pickImage = async (type: "cover" | "profile") => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        console.log("statuss", status)
        if (status !== "granted") {
            Alert.alert("Permission needed", "Please allow access to your photo library.");
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],

        });

        if (!result.canceled && result.assets[0]) {
            type === "cover"
                ? setCoverPhoto(result.assets[0].uri)
                : setProfilePhoto(result.assets[0].uri)

            updateProfile({ avatar: result.assets[0].uri })

            setMimeType(result.assets[0].mimeType ?? 'image/jpeg');
            // console.log("blobb", blob)
            // console.log("formmm ->", formData);
        }
    };

    const isComplete = name.trim().length > 0 && username.trim().length > 0 && quote.trim().length > 0;

    //zustandd set prodile --------------



    const saveProfile = async () => {
        if (!isComplete) return;
        //  router.push("/(tabs)" as any);

        // TODO: send to backend
        console.log("buiiii", quote)
        // updateProfile({ userName: username, bio: quote });
        console.log("---")
        console.log({ name, username, quote, location, website, profilePhoto, coverPhoto });
        console.log("reading profile data", readProfile);

        // process.exit()

        const formData = new FormData();
        console.log("profile phot", profilePhoto)

        formData.append("avatar", {
            uri: profilePhoto,
            name: "profile.jpeg",
            type: "image/jpeg",
        } as any);

        const fileName = profilePhoto?.split("/").pop() || "profile.jpeg";
        ;
        const credentail = { fileName, email: readProfile.email, contentType: mimeType }


        const profileResponse = await createProfile({
            email: readProfile.email, userName: username, bio: quote,
            interest: readProfile.interest
        });
        console.log("setup profile ", profileResponse)
        // // router.push("/(tabs)" as any);
        if (profileResponse?.success) {
            setId({id:profileResponse.id})
        }

        if (profilePhoto) {

            const imageResponse = await fetch(profilePhoto);
            const blob = await imageResponse.blob();
            const response = await uploadProfileImg(credentail);

            console.log("image response", response)
            if (response?.success) {
                const awsResponse = await fetch(response.url, {
                    method: "PUT",
                    body: blob,
                    headers: {
                        "Content-Type": mimeType,
                    },
                });

                console.log("aws", awsResponse)
                const saveImg = await saveImgToDB({ email: readProfile.email });
                console.log("saveIMG", saveImg)
         router.push("/(tabs)" as any);

            }
        }




    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" />

            {/* BG layers */}
            {/* <View style={styles.bgTop} /> */}
            <View style={styles.bgBottom} />

            {/* Tab bar */}
            <Animated.View style={[styles.tabBar, { opacity: headerFade }]}>
                {["Profile", "Interests", "Details"].map((tab, i) => (
                    <View key={tab} style={styles.tabItem}>
                        <Text style={[styles.tabText, i === 0 && styles.tabTextActive]}>{tab}</Text>
                        {i === 0 && <View style={styles.tabIndicator} />}
                    </View>
                ))}
            </Animated.View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
            >

                {/* ── Profile Picture (overlapping cover) ── */}
                <View style={styles.profileAvatarRow}>
                    <Animated.View style={[styles.profileRingOuter, { transform: [{ scale: profileRingScale }] }]}>
                        <TouchableOpacity
                            style={styles.profileRingInner}
                            onPress={() => pickImage("profile")}
                            activeOpacity={0.88}
                        >
                            {profilePhoto ? (
                                <Image source={{ uri: profilePhoto }} style={styles.profileImage} />
                            ) : (
                                <View style={styles.profilePlaceholder}>
                                    <Text style={styles.profilePlaceholderIcon}>👤</Text>
                                </View>
                            )}
                            <View style={styles.profileEditBadge}>
                                <Text style={styles.profileEditIcon}>+</Text>
                            </View>
                        </TouchableOpacity>
                    </Animated.View>

                    <Animated.View style={[styles.profileNameHint, { opacity: contentFade }]}>
                        <Text style={styles.profileNameHintText}>
                            {name.trim() ? name : "Your Name"}
                        </Text>
                        <Text style={styles.profileUsernameHint}>
                            {username.trim() ? `@${username}` : "@username"}
                        </Text>
                    </Animated.View>
                </View>

                {/* ── Form Card ── */}
                <Animated.View
                    style={[
                        styles.card,
                        { opacity: contentFade, transform: [{ translateY: contentSlide }] },
                    ]}
                >
                    <SectionHeader title="Basic Info" delay={200} />

                    <TextInput
                        // label="FULL NAME"
                        style={styles.text}
                        value={name}
                        onChangeText={setName}
                        placeholder="e.g. Alex Rivera"
                        maxLength={40}
                    // delay={250}
                    />
                    <TextInput
                        // label="USERNAME"
                        style={styles.text}
                        value={username}
                        onChangeText={(t) => setUsername(t.replace(/\s+/g, ''))}
                        placeholder="e.g. alexrivera"
                        maxLength={30}
                    // delay={310}
                    />


                    <SectionHeader title="About You" delay={500} />

                    {/* Quote card */}
                    <Animated.View style={[styles.quoteBlock, { opacity: contentFade }]}>
                        {/* <Text style={styles.quoteDecorLeft}>"</Text> */}
                        <TextInput
                            value={quote}
                            onChangeText={setQuote}
                            placeholder="A line that defines you..."
                            placeholderTextColor="rgba(255,255,255,0.2)"
                            multiline
                            maxLength={120}
                            style={styles.quoteInput}
                        />
                        {/* <Text style={styles.quoteDecorRight}>"</Text> */}
                        <Text style={styles.quoteCharCount}>{quote.length}/120</Text>
                    </Animated.View>

                    {/* Save CTA */}
                    <TouchableOpacity
                        style={[styles.saveBtn, !isComplete && styles.saveBtnDisabled]}
                        onPress={saveProfile}
                        // disabled={!isComplete}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.saveBtnText}>
                            {isComplete ? "Save & Continue →" : "Fill name & bio to continue"}
                        </Text>
                    </TouchableOpacity>

                    <Text style={styles.skipText} onPress={() => router.push("/interests" as any)}>
                        Skip for now
                    </Text>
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
        height: COVER_HEIGHT + 120,
        backgroundColor: "#3D1F82",
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        opacity: 0.8,
    },
    bgBottom: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        top: 0,
        backgroundColor: "#160A3A",
    },

    // Tab bar
    tabBar: {
        flexDirection: "row",
        paddingTop: Platform.OS === "ios" ? 56 : 36,
        paddingHorizontal: 24,
        paddingBottom: 10,
    },
    tabItem: { flex: 1, alignItems: "center" },
    tabText: {
        color: "rgba(255,255,255,0.35)",
        fontSize: 13,
        fontWeight: "500",
        letterSpacing: 0.3,
        paddingBottom: 8,
    },
    tabTextActive: { color: "#FFFFFF", fontWeight: "700" },
    tabIndicator: {
        position: "absolute",
        bottom: 0,
        left: "15%",
        right: "15%",
        height: 2.5,
        backgroundColor: "#6C47FF",
        borderRadius: 2,
    },

    scroll: {
        paddingBottom: 60,
    },

    // Cover
    coverContainer: {
        height: COVER_HEIGHT,
        marginHorizontal: 16,
        marginTop: 6,
        borderRadius: 20,
        overflow: "hidden",
        backgroundColor: "rgba(255,255,255,0.06)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.1)",
        justifyContent: "center",
        alignItems: "center",
    },
    coverImage: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
    },
    coverPlaceholder: {
        alignItems: "center",
        gap: 8,
    },
    coverIcon: { fontSize: 32 },
    coverHint: {
        color: "rgba(255,255,255,0.35)",
        fontSize: 13,
        letterSpacing: 0.3,
    },
    coverEditBadge: {
        position: "absolute",
        bottom: 12,
        right: 12,
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: "rgba(108,71,255,0.85)",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.2)",
    },
    coverEditIcon: { color: "#fff", fontSize: 14, fontWeight: "600" },

    // Profile avatar
    profileAvatarRow: {
        flexDirection: "row",
        alignItems: "flex-end",
        paddingHorizontal: 20,
        marginTop: 10,
        marginBottom: 4,
        gap: 14,
    },
    profileRingOuter: {
        width: 92,
        height: 92,
        borderRadius: 46,
        padding: 3,
        backgroundColor: "#1E0E4E",
        shadowColor: "#6C47FF",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 12,
        elevation: 10,
    },
    profileRingInner: {
        flex: 1,
        borderRadius: 43,
        overflow: "hidden",
        backgroundColor: "rgba(108,71,255,0.25)",
        borderWidth: 2,
        borderColor: "rgba(108,71,255,0.6)",
        justifyContent: "center",
        alignItems: "center",
    },
    profileImage: { width: "100%", height: "100%", resizeMode: "cover", },
    profilePlaceholder: { justifyContent: "center", alignItems: "center" },
    profilePlaceholderIcon: { fontSize: 34 },
    profileEditBadge: {
        position: "absolute",
        bottom: 2,
        right: 4,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#6C47FF",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#1E0E4E",
    },
    profileEditIcon: { color: "#fff", fontSize: 13, fontWeight: "800", lineHeight: 16 },
    profileNameHint: {
        flex: 1,
        paddingBottom: 6,
    },
    profileNameHintText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    },
    profileUsernameHint: {
        color: "rgba(255,255,255,0.4)",
        fontSize: 13,
        marginTop: 2,
    },

    // Card
    card: {
        marginHorizontal: 16,
        marginTop: 16,
        backgroundColor: "rgba(80,50,140,0.35)",
        borderRadius: 24,
        borderWidth: 1,
        borderColor: "rgba(150,100,255,0.12)",
        padding: 20,
        paddingBottom: 28,
    },

    // Section header
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        marginTop: 8,
        gap: 8,
    },
    sectionDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "#6C47FF",
    },
    sectionTitle: {
        color: "rgba(255,255,255,0.55)",
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 2,
        textTransform: "uppercase",
        fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    },
    sectionLine: {
        flex: 1,
        height: 1,
        backgroundColor: "rgba(255,255,255,0.06)",
    },

    // Inputs
    inputBlock: { marginBottom: 14 },
    inputLabel: {
        color: "rgba(255,255,255,0.35)",
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 2,
        marginBottom: 7,
        fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    },
    inputWrap: {
        backgroundColor: "rgba(255,255,255,0.06)",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
        paddingHorizontal: 14,
        paddingVertical: 13,
    },
    inputWrapFocused: {
        borderColor: "#6C47FF",
        backgroundColor: "rgba(108,71,255,0.1)",
        shadowColor: "#6C47FF",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    inputWrapMulti: {
        minHeight: 90,
        paddingBottom: 28,
    },
    textInput: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "400",
    },
    textInputMulti: {
        textAlignVertical: "top",
        lineHeight: 22,
    },
    charCount: {
        position: "absolute",
        bottom: 8,
        right: 12,
        color: "rgba(255,255,255,0.2)",
        fontSize: 11,
        fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    },
    text: {
        color: "#E8E0FF",
        backgroundColor: "#4a3785",
        borderColor: "rgba(67, 86, 173, 0.25)",
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        marginTop: 3,
        marginBottom: 5
    },
    // Quote
    quoteBlock: {
        backgroundColor: "rgba(108,71,255,0.12)",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "rgba(108,71,255,0.25)",
        padding: 1,
        height: 200,
        // paddingTop: 28,
        // paddingBottom: 32,
        position: "relative",
        marginBottom: 24,
    },
    quoteDecorLeft: {
        position: "absolute",
        top: 6,
        left: 14,
        fontSize: 42,
        color: "rgba(108,71,255,0.5)",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        lineHeight: 42,
    },
    quoteDecorRight: {
        position: "absolute",
        bottom: 6,
        right: 14,
        fontSize: 42,
        color: "rgba(108,71,255,0.5)",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        lineHeight: 42,
    },
    quoteInput: {
        color: "#E8E0FF",
        fontSize: 12,
        fontStyle: "italic",
        lineHeight: 26,
        // textAlign: "center",
        minHeight: 60,
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    },
    quoteCharCount: {
        position: "absolute",
        bottom: 10,
        right: 48,
        color: "rgba(255,255,255,0.2)",
        fontSize: 10,
        fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    },

    // Save button
    saveBtn: {
        backgroundColor: "#6C47FF",
        borderRadius: 14,
        height: 54,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#6C47FF",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.45,
        shadowRadius: 14,
        elevation: 8,
        marginBottom: 14,
    },
    saveBtnDisabled: {
        backgroundColor: "rgba(108,71,255,0.3)",
        shadowOpacity: 0,
        elevation: 0,
    },
    saveBtnText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
        letterSpacing: 0.4,
    },
    skipText: {
        textAlign: "center",
        color: "rgba(255,255,255,0.3)",
        fontSize: 13,
        letterSpacing: 0.3,
    },
});