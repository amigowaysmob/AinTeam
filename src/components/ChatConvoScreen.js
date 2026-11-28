import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Clipboard,
  FlatList,
  Image,
  ImageBackground,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { BASE_URL, fetchData } from "./api/Api";
import ChatInputBar from "./ChatInput";
import ChatMessageItem from "./ChatMessageItem";
import DeleteMessagesButton from "./DeleteButton";

const LIMIT = 50;

const ChatConvoScreen = ({route}) => {
  const {item} = route?.params || {};

  const navigation = useNavigation();
  const flatListRef = useRef();
  const swipeRefs = useRef(new Map());
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [onlinestatus, setOnlinestatus] = useState(item?.lastSeen);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  const socketRef = useRef(null);

  // pagination for loading older messages (inverted list -> onEndReached = older msgs)
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useFocusEffect(
    useCallback(() => {
      console.log("🔄 Screen focused - initializing socket...");

      const socket = io("https://icspro.in", {
        path: "/socket.io",
        transports: ["polling", "websocket"],
        reconnection: true,
        reconnectionAttempts: 5,
        timeout: 10000,
      });

      socketRef.current = socket;

      socket.on("connect", () => {
        console.log("✅ Connected to server");
        console.log("🆔 Socket ID:", socket.id);

        if (profileDetails?.id) {
          socket.emit("join_user", profileDetails.id);
        }

        if (item?.conversationId) {
          socket.emit("join_room", item.conversationId);
        }
      });

      socket.on("connect_error", (err) => {
        console.log("❌ Connection Error:", err.message);
      });

      socket.on("disconnect", (reason) => {
        console.log("❌ Disconnected:", reason);
      });

      socket.on("user_online", () => {
        console.log("🟢 User Online");
        setOnlinestatus("Online");
      });

      socket.on("user_offline", (data) => {
        console.log("⚫ User Offline:", data);
        setOnlinestatus(data?.lastSeen || "Offline");
      });

      // 📩 RECEIVE MESSAGE — prepend since list is inverted (index 0 = bottom)
      socket.on("receive_message", (data) => {
        console.log("📩 Message received:", data);

        const formatted = {
          id: data._id,
          text: data.text || "",
          sender: data.senderId === profileDetails?.id ? "me" : "them",
          senderName: data.senderName,
          time: new Date(data.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          attachment: data.attachment,
          status: data.status,
          forwardedFrom: data?.forwardedFrom,
          replyTo: data?.replyTo,
        };

        setMessages((prev) => {
          const exists = prev.some((m) => m.id === formatted.id);
          if (exists) return prev;
          return [formatted, ...prev]; // prepend, no scrollToEnd needed
        });
      });

      socket.emit("test_event", {msg: "Hello from client"});

      return () => {
        console.log("🧹 Cleaning up socket...");
        socket.disconnect();
        socketRef.current = null;
      };
    }, [profileDetails?.id, item?.conversationId]),
  );

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      // inverted list: no need to scrollToEnd on keyboard show, bottom stays anchored
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    getMessagesList(1, false);
  }, []);

  const emojis = ["❤️", "😂", "😮", "😢"];

  // pageNum/append let this double as both initial load and "load older" pagination
  const getMessagesList = async (pageNum = 1, append = false) => {
    try {
      const response = await fetchData("chat-messages", "POST", {
        companyId: profileDetails?.companyId,
        userId: profileDetails?.id,
        limit: LIMIT,
        page: pageNum,
        search: "",
        conversationId: item?.conversationId,
      });

      console.log(response,"test1-------");
      
      if (response?.success) {
        const formattedMessages = response.messages.map((msg) => ({
          id: msg._id,
          text: msg.text || "",
          reaction: msg.reactions || "",
          sender: msg.senderId == profileDetails?.id ? "me" : "them",
          senderName: msg.senderName,
          time: new Date(msg.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          starred: false,
          replyTo: msg?.replyTo,
          attachment: msg.attachment,
          status: msg.senderId === profileDetails?.id ? "sent" : "them",
          readBy: msg.readBy || [],
          deleted: msg?.deletedFor?.length || msg?.deletedForAll ? true : false,
          edited: msg?.edited ? true : false,
          forwardedFrom: msg?.forwardedFrom,
        }));

        // NOTE: if your backend already returns newest-first (sort: timestamp -1),
        // remove the .reverse() below. If it returns oldest-first, keep it —
        // inverted FlatList needs data ordered newest-first (index 0 = bottom).
        const ordered = formattedMessages.reverse();

        setHasMore(formattedMessages.length === LIMIT);
        setMessages((prev) => (append ? [...prev, ...ordered] : ordered));
      }
    } catch (err) {}
  };

  const loadOlderMessages = () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    getMessagesList(nextPage, true).finally(() => {
      setPage(nextPage);
      setLoadingMore(false);
    });
  };

  const isSent = selectedMsg?.senderId === profileDetails?.id;
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [activeReactionMsg, setActiveReactionMsg] = useState(null);
  const messageInputRef = useRef(null);

  const toggleSelectMessage = (msg) => {
    if (!msg?.id) return;
    setSelectedMessages((prev) => {
      const exists = prev.find((m) => m.id === msg.id);
      let updated;
      if (exists) {
        updated = prev.filter((m) => m.id !== msg.id);
      } else {
        updated = [...prev, msg];
      }
      setSelectionMode(updated.length > 0);
      return updated;
    });
  };

  const [selectedMsg, setSelectedMsg] = useState(null);
  const [showActionModal, setShowActionModal] = useState(false);

  const updateMessage = async (text) => {
    try {
      const response = await fetchData("chat-edit-message", "POST", {
        messageId: editingMessage.id,
        userId: profileDetails.id,
        text,
      });
      if (response.success) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === editingMessage.id
              ? {
                  ...msg,
                  text,
                  edited: true,
                }
              : msg,
          ),
        );
        setEditingMessage(null);
        setInputText("");
      }
    } catch (err) {}
  };

  const addReaction = async (emoji) => {
    if (!selectedMsg) return;
    try {
      const response = await fetchData("chat-react-message", "POST", {
        messageId: selectedMsg.id,
        userId: profileDetails.id,
        emoji: emoji,
      });
      if (response.success) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === selectedMsg.id
              ? {
                  ...msg,
                  reaction: {
                    ...(msg.reaction || {}),
                    [emoji]: [
                      ...((msg.reaction || {})[emoji] || []),
                      profileDetails.id,
                    ],
                  },
                }
              : msg,
          ),
        );
        setShowActionModal(false);
        setSelectedMsg(null);
      }
    } catch (e) {}
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // pull-to-refresh reloads from page 1 (inverted list: pull-to-refresh
      // gesture is at the top physically, which is the START of the list here)
      setPage(1);
      await getMessagesList(1, false);
    } catch (error) {
    } finally {
      setRefreshing(false);
    }
  };

  const sendMessage = async (data = {}) => {
    const text = (data.text ?? inputText).trim();
    if (!text && !data.uri) return;
    setInputText("");
    const tempId = Date.now().toString();
    try {
      const formData = new FormData();
      formData.append("companyId", profileDetails?.companyId);
      formData.append("userId", profileDetails?.id);
      formData.append("conversationId", item?.conversationId);
      formData.append("text", text);
      if (replyTo) {
        formData.append("replyTo", JSON.stringify(replyTo));
      }
      if (data.uri) {
        let fileName = data.uri.split("/").pop();
        let mimeType = "application/octet-stream";
        switch (data.type) {
          case "image":
            mimeType = "image/jpeg";
            break;

          case "video":
            mimeType = "video/mp4";
            break;

          case "audio":
            mimeType = "audio/m4a";
            break;

          case "file":
            mimeType = "application/octet-stream";
            break;
        }
        formData.append("file", {
          uri: data.uri,
          name: fileName,
          type: mimeType,
        });
      }
      const response = await fetch(`${BASE_URL}chat-send-message`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        console.log("Uploaded",JSON.stringify(result, null,2));
      } else {
        console.log("Upload failed", result);
      }
    } catch (e) {
      console.log("Send Error", e);
    } finally {
      setReplyTo(null);
      setSelectedMsg(null);
    }
  };

  const toggleStar = () => {
    if (!selectedMsg?.id) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === selectedMsg.id ? {...m, starred: !m.starred} : m,
      ),
    );
    setShowActionModal(false);
    setSelectedMsg(null);
  };

  const scrollToReplyMessage = (replyMessageId) => {
    const index = messages.findIndex((msg) => msg.id === replyMessageId);
    if (index === -1) {
      console.log("Reply message not found:", replyMessageId);
      return;
    }
    flatListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  const deleteMsg = () => {
    if (!selectedMsg?.id) return;
    setMessages((prev) => prev.filter((m) => m.id !== selectedMsg.id));
    setShowActionModal(false);
    setSelectedMsg(null);
  };

  const copyMsg = () => {
    if (!selectedMsg?.text) return;
    Clipboard.setString(selectedMsg.text);
    setShowActionModal(false);
    setSelectedMsg(null);
  };

  const editMsg = () => {
    if (!selectedMsg?.id) return;
    setEditingMessage(selectedMsg);
    setInputText(selectedMsg.text);
    setShowActionModal(false);
    setSelectedMsg(null);

    setTimeout(() => {
      messageInputRef.current?.focus();
    }, 100);
  };

  const renderItem = ({item}) => (
    <ChatMessageItem
      item={item}
      selectionMode={selectionMode}
      selectedMessages={selectedMessages}
      toggleSelectMessage={toggleSelectMessage}
      setSelectedMsg={setSelectedMsg}
      setShowActionModal={setShowActionModal}
      setReplyTo={setReplyTo}
      swipeRefs={swipeRefs}
      messageInputRef={messageInputRef}
      PROFILE_ID={profileDetails?.id}
      scrollToReplyMessage={scrollToReplyMessage}
    />
  );

  const clearSelection = () => {
    setSelectedMessages([]);
    setSelectionMode(false);
  };

  const onDeleteSuccess = () => {
    clearSelection();
    setPage(1);
    getMessagesList(1, false);
  };

  const starSelected = () => {
    const ids = selectedMessages.map((m) => m.id);
    setMessages((prev) =>
      prev.map((m) => (ids.includes(m.id) ? {...m, starred: !m.starred} : m)),
    );
    clearSelection();
  };

  const handlereply = async () => {
    setShowActionModal(false);
    setReplyTo(selectedMsg);
  };

  return (
    <SafeAreaView style={{flex: 1}} edges={["top", "left", "right", "bottom"]}>
      <View style={[styles.container, {paddingBottom: keyboardHeight}]}>
        {selectionMode ? (
          <View style={styles.selectionHeader}>
            <TouchableOpacity onPress={clearSelection}>
              <Ionicons name="close" size={24} />
            </TouchableOpacity>
            <Text style={{flex: 1, textAlign: "center"}}>
              {selectedMessages.length} selected
            </Text>
            <TouchableOpacity
              style={{marginHorizontal: wp(2)}}
              onPress={() =>
                navigation.navigate("ForwardScreen", {
                  messages: selectedMessages,
                })
              }>
              <Ionicons name="arrow-redo-outline" size={wp(6)} />
            </TouchableOpacity>
            <DeleteMessagesButton
              canDeleteForEveryone={selectedMessages.every(
                (msg) => msg.sender === "me",
              )}
              selectedMessages={selectedMessages}
              onRefresh={onDeleteSuccess}
            />
          </View>
        ) : (
          <View style={styles.header}>
            <Ionicons
              onPress={() => navigation.goBack()}
              name="chevron-back"
              size={wp(7)}
            />
            <Pressable
              style={{flexDirection: "row", flex: 1}}
              onPress={() =>
                navigation.navigate("ChatProfileScreen", {
                  userData: item,
                })
              }>
              <Image
                source={
                  item?.avatar
                    ? {uri: item.avatar}
                    : require("../../assets/profile.png")
                }
                style={styles.avatar}
              />
              <View>
                <Text style={styles.name}>{item?.name}</Text>
                <Text style={styles.lastSeen}>{onlinestatus || "Online"}</Text>
              </View>
            </Pressable>
          </View>
        )}

        <ImageBackground
          source={require("../../assets/chatBg.jpg")}
          resizeMode="cover"
          style={styles.chatBackground}
          imageStyle={styles.chatBgImage}>
          <View style={{flex: 1, paddingBottom: hp(2)}}>
            <FlatList
              inverted
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[COLORS.primary]}
                  tintColor={COLORS.primary}
                />
              }
              ListEmptyComponent={
                <View >
                  <Text
                    style={{
                      alignSelf: "center",
                      padding: wp(2),
                      backgroundColor: COLORS?.primary + "12",
                      paddingHorizontal: wp(6),
                      borderRadius: wp(2),
                    }}>
                    No chats
                  </Text>
                </View>
              }
              ref={flatListRef}
              data={messages}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              onEndReached={loadOlderMessages}
              onEndReachedThreshold={0.3}
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                    viewPosition: 0.5,
                  });
                }, 500);
              }}
              contentContainerStyle={{
                padding: wp(3),
                paddingBottom: hp(2),
              }}
              // perf tuning — trims off-screen rows and batch sizes for smoother scroll
              initialNumToRender={20}
              maxToRenderPerBatch={20}
              windowSize={10}
              removeClippedSubviews={Platform.OS === "android"}
            />
          </View>
        </ImageBackground>
        <View style={styles.inputContainer}>
          {replyTo && (
            <View style={styles.replyBar}>
              <View style={styles.replyBarLine} />
              <View style={{flex: 1}}>
                {!!replyTo.text && (
                  <Text numberOfLines={1} style={styles.replyBarText}>
                    {replyTo.text}
                  </Text>
                )}
                {replyTo.attachment && (
                  <Text numberOfLines={1} style={styles.replyBarSubText}>
                    {replyTo.attachment.type === "image" && "📷 Photo"}
                    {replyTo.attachment.type === "video" && "🎥 Video"}
                    {replyTo.attachment.type === "audio" && "🎤 Voice Message"}
                    {replyTo.attachment.type === "document" &&
                      (replyTo.attachment.name || "📄 Document")}
                  </Text>
                )}
              </View>
              <TouchableOpacity onPress={() => setReplyTo(null)}>
                <Ionicons name="close" size={20} />
              </TouchableOpacity>
            </View>
          )}
          <ChatInputBar
            inputText={inputText}
            setInputText={setInputText}
            onSend={(item) => sendMessage(item)}
            messageInputRef={messageInputRef}
          />
        </View>
      </View>
      <Modal
        visible={showActionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActionModal(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowActionModal(false);
            setSelectedMsg(null);
          }}>
          <View>
            <View style={styles.bubbleContainer}>
              <View
                style={[
                  styles.bubble,
                  selectedMsg?.status === "sent"
                    ? styles.sentBubble
                    : styles.receivedBubble,
                ]}>
                {selectedMsg?.attachment?.type ? (
                  <Text
                    style={[
                      {
                        color:
                          selectedMsg?.status !== "sent" ? "#000" : "#ffff",
                      },
                    ]}>
                    <Ionicons
                      name="document-attach-outline"
                      size={wp(4)}
                      color={selectedMsg?.status !== "sent" ? "#000" : "#ffff"}
                    />
                    {selectedMsg?.attachment?.type}
                  </Text>
                ) : (
                  <Text numberOfLines={2} style={[styles.msgText, {}]}>
                    {selectedMsg?.text}
                  </Text>
                )}
              </View>
            </View>
            <View style={styles.actionBox}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-around",
                }}>
                {emojis.map((e) => (
                  <Text
                    key={e}
                    onPress={() => {
                      addReaction(e);
                      setShowActionModal(false);
                    }}
                    style={{fontSize: wp(5)}}>
                    {e}
                  </Text>
                ))}
              </View>
              <View
                style={{
                  height: 1,
                  backgroundColor: "#eee",
                  marginVertical: wp(2),
                }}
              />
              {selectedMsg?.status === "sent" && (
                <ActionBtn
                  icon="create-outline"
                  label="Edit"
                  onPress={editMsg}
                />
              )}
              <ActionBtn
                icon="arrow-redo-outline"
                label="Reply"
                onPress={handlereply}
              />
              <ActionBtn icon="copy-outline" label="Copy" onPress={copyMsg} />
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const ActionBtn = ({icon, label, onPress}) => (
  <TouchableOpacity onPress={onPress} style={styles.actionRow}>
    <Ionicons name={icon} size={20} color="#333" />
    <Text style={styles.actionText}>{label}</Text>
  </TouchableOpacity>
);

export default ChatConvoScreen;

const styles = StyleSheet.create({
  bubbleContainer: {marginTop: wp(4), alignItems: "center"},
  bubble: {width: "50%", padding: wp(3), borderRadius: wp(3)},
  sentBubble: {
    backgroundColor: COLORS.primary,
    alignSelf: "flex-end",
    borderTopRightRadius: 2,
  },
  receivedBubble: {
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    borderTopLeftRadius: 2,
  },
  msgText: {fontSize: wp(3.5), color: "#ccc"},
  chatBackground: {flex: 1},
  replyBarSubText: {
    fontSize: wp(3),
    color: "#666",
    marginTop: 2,
    fontWeight: "500",
  },
  chatBgImage: {
    opacity: 0.09,
  },
  container: {flex: 1, backgroundColor: COLORS.primary + "12"},
  header: {
    height: hp(8),
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(4),
    borderBottomWidth: 0.5,
    borderColor: COLORS.primary + "22",
  },
  avatar: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    marginHorizontal: wp(2),
  },
  name: {fontSize: wp(3.8), fontWeight: "600"},
  lastSeen: {fontSize: wp(2.8), color: "#777"},
  selectionHeader: {
    height: hp(8),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(3),
    backgroundColor: "#fff",
  },

  inputContainer: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  replyBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: wp(2),
    paddingVertical: wp(4),
    backgroundColor: "#f1f1f1",
  },
  replyBarLine: {
    width: 4,
    height: "100%",
    backgroundColor: COLORS.primary,
    marginRight: wp(2),
    borderRadius: 2,
  },
  replyBarText: {fontSize: wp(3.2), color: "#111"},
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionBox: {
    width: wp(60),
    marginTop: wp(3),
    backgroundColor: "#fff",
    borderRadius: wp(4),
    paddingVertical: wp(2),
    elevation: 10,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: wp(3),
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },
  actionText: {
    marginLeft: wp(3),
    fontSize: wp(3.5),
    color: "#333",
  },
});