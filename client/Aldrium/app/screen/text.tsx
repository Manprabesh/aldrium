import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Animated,
  Image,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
  Dimensions,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { io } from "socket.io-client";
const { width } = Dimensions.get("window");
const socket = io(
  "http://10.221.212.191:3000",
  {
    transports: ["websocket"],
  }
);

import axios from "axios";


// ─── Types ────────────────────────────────────────────────────────────────────

type Message = {
  id: string;
  text: string;
  fromMe: boolean;
  time: string;
  status?: "sent" | "delivered" | "read";
};

// ─── Seed messages ────────────────────────────────────────────────────────────

const SEED_MESSAGES: Message[] = [
  { id: "1", text: "Hey! How are you doing? 👋", fromMe: false, time: "10:02 AM" },
  { id: "2", text: "I'm great, thanks! Been working on a new project", fromMe: true, time: "10:03 AM", status: "read" },
  { id: "3", text: "Oh nice! What kind of project?", fromMe: false, time: "10:04 AM" },
  { id: "4", text: "A social app — really interesting challenge so far", fromMe: true, time: "10:05 AM", status: "read" },
  { id: "5", text: "That sounds amazing! When are you free to catch up?", fromMe: false, time: "10:08 AM" },
];

// ─── Bubble Component ─────────────────────────────────────────────────────────

function Bubble({ msg, isLast }: { msg: Message; isLast: boolean }) {
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, tension: 120, friction: 9, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.bubbleWrapper,
        msg.fromMe ? styles.bubbleWrapperMe : styles.bubbleWrapperThem,
        { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <View style={[styles.bubble, msg.fromMe ? styles.bubbleMe : styles.bubbleThem]}>
        <Text style={[styles.bubbleText, msg.fromMe ? styles.bubbleTextMe : styles.bubbleTextThem]}>
          {msg.text}
        </Text>
      </View>
      <View style={[styles.metaRow, msg.fromMe ? styles.metaRowMe : styles.metaRowThem]}>
        <Text style={styles.timeLabel}>{msg.time}</Text>
        {msg.fromMe && msg.status === "read" && (
          <Text style={styles.readReceipt}>✓✓</Text>
        )}
        {msg.fromMe && msg.status === "delivered" && (
          <Text style={styles.deliveredReceipt}>✓✓</Text>
        )}
        {msg.fromMe && msg.status === "sent" && (
          <Text style={styles.sentReceipt}>✓</Text>
        )}
      </View>
    </Animated.View>
  );
}

// ─── Date Separator ───────────────────────────────────────────────────────────

function DateSeparator({ label }: { label: string }) {
  return (
    <View style={styles.dateSep}>
      <View style={styles.dateSepLine} />
      <Text style={styles.dateSepText}>{label}</Text>
      <View style={styles.dateSepLine} />
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
import { userData } from "@/store/user";
export default function ChatPanel() {
  const router = useRouter();
  const params = useLocalSearchParams();
  console.log("params", params)

  const name = (params.name as string) || "User";
  const avatar = (params.avatar as string) || "";
  const isOnline = params.online === "true";

  const [messages, setMessages] = useState<Message[]>(SEED_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatRef = useRef<FlatList>(null);

  const headerFade = useRef(new Animated.Value(0)).current;
  const currentUserId = userData((s) => s.user.email);
  console.log("current user", currentUserId)
  const receiverId = params.id as string;
  console.log("receiver", receiverId)

  const fetchMessages = async () => {
    console.log("fetch message")
    try {

      const response =
        await axios.get(
          `http://10.221.212.191:3000/api/v1/${currentUserId}/${receiverId}`
        );
        console.log("response",response)

      const formattedMessages =
        response.data.messages.map(
          (msg: any) => {

            return {

              id: msg._id,

              text: msg.text,

              fromMe:
                msg.senderId ===
                currentUserId,

              time:
                new Date(
                  msg.createdAt
                ).toLocaleTimeString(
                  [],
                  {
                    hour: "2-digit",
                    minute:
                      "2-digit",
                  }
                ),

              status:
                msg.seen
                  ? "read"
                  : msg.delivered
                    ? "delivered"
                    : "sent",

            };

          }
        );

      setMessages(
        formattedMessages
      );

      setTimeout(() => {

        flatRef.current
          ?.scrollToEnd({
            animated: false,
          });

      }, 100);

    } catch (err) {

      console.log(
        "FETCH MESSAGE ERROR:",
        err
      );

    }

  };



  useEffect(() => {

    Animated.timing(headerFade, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    // register socket user
    socket.emit(
      "register",
      currentUserId
    );
    fetchMessages()
    // receive messages
    socket.on(
      "private_message",
      (data) => {
        const isCurrentChat = (data.senderId === receiverId && data.receiverId === currentUserId) ||

          (data.senderId === currentUserId

            &&

            data.receiverId ===
            receiverId
          );
        const incomingMessage: Message = {
          id: data.id,
          text:
            data.message,

          fromMe: data.senderId === currentUserId,

          time:
            new Date(
              data.createdAt
            ).toLocaleTimeString(
              [],
              {
                hour: "2-digit",
                minute:
                  "2-digit",
              }
            ),

          status: "delivered",
        };
        if (!isCurrentChat) {
          return;
        }
        setMessages((prev) => [
          ...prev,
          incomingMessage,
        ]);

        // seen emit
        if (data.senderId !== currentUserId) {

          socket.emit(
            "message_seen",
            {
              senderId:
                data.senderId,

              receiverId:
                currentUserId,

              messageId:
                data.id,
            }
          );

        }

      }
    );

    // seen listener
    socket.on(
      "message_seen",
      ({ messageId }) => {

        setMessages((prev) =>
          prev.map((msg) => {

            if (
              msg.id === messageId
            ) {

              return {
                ...msg,
                status: "read",
              };
            }

            return msg;
          })
        );

      }
    );


    socket.on(
      "typing",
      ({
        senderId,
        isTyping,
      }) => {
console.log("istyp,ing",senderId)
        if (
          senderId === receiverId
        ) {

          setIsTyping(isTyping);

        }

      }
    );
    return () => {

      socket.off(
        "private_message"
      );

      socket.off(
        "message_seen"
      );
      socket.off("typing");
    };

  }, []);

  // Simulate typing indicator after send
  const simulateReply = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const replies = [
        "That's great to hear! 🙌",
        "Sounds like a plan!",
        "Totally agree with you 😄",
        "Let me know when you're free",
        "Can't wait to see it!",
      ];
      const reply: Message = {
        id: Date.now().toString() + "_r",
        text: replies[Math.floor(Math.random() * replies.length)],
        fromMe: false,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, reply]);
    }, 1800);
  };

  const sendMessage = () => {

    const trimmed =
      input.trim();

    if (!trimmed) return;

    const localMessage: Message = {
      id:
        Date.now().toString(),

      text: trimmed,

      fromMe: true,

      time:
        new Date()
          .toLocaleTimeString(
            [],
            {
              hour: "2-digit",
              minute:
                "2-digit",
            }
          ),

      status: "sent",
    };

    // local UI update
    setMessages((prev) => [
      ...prev,
      localMessage,
    ]);

    // socket emit
    socket.emit(
      "private_message",
      {
        senderId:
          currentUserId,

        receiverId,

        message: trimmed,
      }
    );

    setInput("");

    setTimeout(() => {

      flatRef.current
        ?.scrollToEnd({
          animated: true,
        });

    }, 80);

  };

  const typingAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (isTyping) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(typingAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(typingAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      typingAnim.stopAnimation();
      typingAnim.setValue(0);
    }
  }, [isTyping]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Background */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerFade }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.headerUser} activeOpacity={0.8}>
          <View style={styles.headerAvatarWrap}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.headerAvatar} />
            ) : (
              <View style={styles.headerAvatarFallback}>
                <Text style={styles.headerAvatarInitial}>{name[0]}</Text>
              </View>
            )}
            {isOnline && <View style={styles.headerOnlineDot} />}
          </View>
          <View>
            <Text style={styles.headerName}>{name}</Text>
            <Text style={styles.headerStatus}>
              {isTyping ? "typing..." : isOnline ? "Active now" : "Offline"}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionIcon}>📞</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionIcon}>⋯</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(m) => m.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={<DateSeparator label="Today" />}
          renderItem={({ item, index }) => (
            <Bubble msg={item} isLast={index === messages.length - 1} />
          )}
          ListFooterComponent={
            isTyping ? (
              <View style={styles.typingWrap}>
                <View style={styles.typingBubble}>
                  <Animated.Text style={[styles.typingDots, { opacity: typingAnim }]}>
                    ● ● ●
                  </Animated.Text>
                </View>
              </View>
            ) : null
          }
        />

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.attachBtn}>
            <Text style={styles.attachIcon}>＋</Text>
          </TouchableOpacity>

          <View style={styles.inputWrap}>
            <TextInput
              value={input}
              onChangeText={(text) => {

                setInput(text);

                socket.emit(
                  "typing",
                  {
                    senderId:
                      currentUserId,

                    receiverId,

                    isTyping:
                      text.length > 0,
                  }
                );

              }}
              placeholder="Type a message..."
              placeholderTextColor="rgba(255,255,255,0.22)"
              style={styles.textInput}
              multiline
              maxLength={500}
              onSubmitEditing={sendMessage}
              returnKeyType="send"
            />
            <TouchableOpacity style={styles.emojiBtn}>
              <Text style={styles.emojiIcon}>🙂</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
            onPress={sendMessage}
            disabled={!input.trim()}
            activeOpacity={0.8}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0E0820" },
  flex: { flex: 1 },

  bgTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 180,
    backgroundColor: "#2A1268",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    opacity: 0.7,
  },
  bgBottom: {
    position: "absolute",
    top: 140,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#0E0820",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: Platform.OS === "ios" ? 56 : 38,
    paddingBottom: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.07)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  backIcon: {
    color: "#F4F0FF",
    fontSize: 24,
    fontWeight: "300",
    lineHeight: 28,
    marginTop: -2,
  },
  headerUser: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerAvatarWrap: { position: "relative" },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "rgba(124,92,255,0.5)",
  },
  headerAvatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(124,92,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerAvatarInitial: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  headerOnlineDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#22D46E",
    borderWidth: 2,
    borderColor: "#0E0820",
  },
  headerName: {
    color: "#F4F0FF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.1,
  },
  headerStatus: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 12,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionIcon: { fontSize: 15 },

  // Messages list
  messagesList: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },

  // Date separator
  dateSep: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
    gap: 10,
  },
  dateSepLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  dateSepText: {
    color: "rgba(255,255,255,0.2)",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
  },

  // Bubble
  bubbleWrapper: {
    maxWidth: width * 0.72,
    marginBottom: 4,
  },
  bubbleWrapperMe: {
    alignSelf: "flex-end",
    alignItems: "flex-end",
  },
  bubbleWrapperThem: {
    alignSelf: "flex-start",
    alignItems: "flex-start",
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMe: {
    backgroundColor: "#6B3FFF",
    borderBottomRightRadius: 5,
  },
  bubbleThem: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    borderBottomLeftRadius: 5,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
  },
  bubbleTextMe: {
    color: "#FFFFFF",
  },
  bubbleTextThem: {
    color: "rgba(255,255,255,0.82)",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
    marginBottom: 8,
  },
  metaRowMe: { justifyContent: "flex-end" },
  metaRowThem: { justifyContent: "flex-start" },
  timeLabel: {
    color: "rgba(255,255,255,0.2)",
    fontSize: 10,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
  },
  readReceipt: { color: "#7C5CFF", fontSize: 11 },
  deliveredReceipt: { color: "rgba(255,255,255,0.3)", fontSize: 11 },
  sentReceipt: { color: "rgba(255,255,255,0.25)", fontSize: 11 },

  // Typing
  typingWrap: {
    alignSelf: "flex-start",
    marginLeft: 0,
    marginTop: 4,
    marginBottom: 8,
  },
  typingBubble: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    borderRadius: 18,
    borderBottomLeftRadius: 5,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  typingDots: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    letterSpacing: 3,
  },

  // Input bar
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: Platform.OS === "ios" ? 28 : 14,
    backgroundColor: "rgba(14,8,32,0.95)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    gap: 8,
  },
  attachBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 1,
  },
  attachIcon: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 20,
    lineHeight: 24,
    fontWeight: "300",
  },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    paddingHorizontal: 14,
    paddingVertical: 9,
    minHeight: 42,
    maxHeight: 110,
  },
  textInput: {
    flex: 1,
    color: "#EDE9FF",
    fontSize: 15,
    lineHeight: 22,
    padding: 0,
    margin: 0,
    maxHeight: 90,
  },
  emojiBtn: {
    paddingLeft: 6,
    paddingBottom: 1,
  },
  emojiIcon: { fontSize: 18 },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#6B3FFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 1,
    shadowColor: "#6B3FFF",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  sendBtnDisabled: {
    backgroundColor: "rgba(107,63,255,0.22)",
    shadowOpacity: 0,
    elevation: 0,
  },
  sendIcon: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 2,
  },
});