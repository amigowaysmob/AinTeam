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
import DeleteMessagesButton from "./DeleteButton";
import GroupChatMessageItem from "./GroupChatMessageItem";

const GroupChatScreen = ({ route }) => {
  const { item } = route?.params || {};
  const navigation = useNavigation();
  const flatListRef = useRef();
  const swipeRefs = useRef(new Map());
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  const socketRef = useRef(null);
  const initialized = useRef(false);

  useFocusEffect(
    useCallback(() => {
      const socket = io("https://icspro.in", {
        path: "/socket.io",
        transports: ["polling", "websocket"],
        reconnection: true,
      });
      socketRef.current = socket;
      socket.on("connect", () => {
        // console.log("✅ Connected:", socket.id);
      });
      socket.on("receive_message", (data) => {
        // console.log("📩 Message:", data);
        getMessagesList();
      });
      socket.on("disconnect", (reason) => {
        // console.log("🔌 Disconnected:", reason);
      });
      return () => {
        socket.disconnect();
        socketRef.current = null;
      };
    }, []),
  );

  // Real keyboard height is tracked here and applied as paddingBottom on the
  // main flex container below (not as position:absolute on the input bar),
  // so the FlatList shrinks and the input bar stays in normal flow, always
  // sitting right above the keyboard instead of floating over the list.
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 200);
      },
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: false });
        }, 100);
      },
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    console.log("item", JSON.stringify(item, null, 2));
    getMessagesList();
  }, []);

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
    } catch (e) {
      console.log(e);
    }
  };
  const emojis = ["❤️", "😂", "😮", "😢"];

  const getMessagesList = async () => {
    try {
      const response = await fetchData("chat-messages", "POST", {
        companyId: profileDetails?.companyId,
        userId: profileDetails?.id,
        limit: 500,
        page: 1,
        search: "",
        conversationId: item?.conversationId,
      });
      if (response?.success) {
        const formattedMessages = response.messages.map((msg) => ({
          id: msg._id,
          text: msg.text || "",
          senderId: msg.senderId,
          sender: msg.senderId === profileDetails?.id ? "me" : "them",
          senderName: msg.senderName,
          time: new Date(msg.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          timestamp: msg.timestamp,
          status: msg.status,
          attachment: msg.attachment,
          replyTo: msg.replyTo,
          reactions: msg.reactions,
          readBy: msg.readBy,
          edited: msg.edited,
          editedAt: msg.editedAt,
          deletedForAll: msg.deletedForAll,
          deletedFor: msg.deletedFor,
          pinnedBy: msg.pinnedBy,
          forwardedFrom: msg.forwardedFrom,
          deleted: msg?.deletedFor?.length || msg?.deletedForAll ? true : false,
          edited: msg?.edited ? true : false,
        }));
        setMessages(formattedMessages);
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({
            animated: false,
          });
        }, 100);
      }
    } catch (err) {
      console.log("Message Error", err);
    }
  };
  const isSent = selectedMsg?.status === "sent";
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
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      getMessagesList();
      // API call or refresh logic
    } catch (error) {
      // console.log(error);
    } finally {
      setRefreshing(false);
    }
  };

  const sendMessage = async (data = {}) => {
    const text = (data.text ?? inputText).trim();
    // Nothing to send
    if (!text && !data.uri) return;
    const tempId = Date.now().toString();
    // Alert.alert("", JSON.stringify(selectedMsg, null, 2));
    try {
      const formData = new FormData();
      formData.append("companyId", profileDetails?.companyId);
      formData.append("userId", profileDetails?.id);
      formData.append("conversationId", item?.conversationId);
      formData.append("text", text);
      formData.append("replyTo", JSON.stringify(replyTo));
      // Alert.alert("", JSON.stringify(formData, null, 2));
      // return;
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
            mimeType = "audio/m4a"; // Expo recorder output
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
      if (response.ok && result.success) {
        console.log("Uploaded", result);
        getMessagesList();
      } else {
        console.log("Upload failed", result);
      }
    } catch (e) {
      console.log("Send Error", e);
    } finally {
      setReplyTo(null);
      setInputText(null);
      setSelectedMsg(null);
    }
  };
  const toggleStar = () => {
    if (!selectedMsg?.id) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === selectedMsg.id ? { ...m, starred: !m.starred } : m,
      ),
    );
    setShowActionModal(false);
    setSelectedMsg(null);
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

  const handlereply = async () => {
    // Alert.alert("", JSON.stringify(selectedMsg));
    setShowActionModal(false);
    setReplyTo(selectedMsg);
  };
  const editMsg = () => {
    if (!selectedMsg?.id) return;

    setInputText(selectedMsg.text);

    setMessages((prev) =>
      prev.map((m) =>
        m.id === selectedMsg.id
          ? { ...m, text: selectedMsg.text, isEditing: true }
          : m,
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
  const renderItem = ({ item }) => (
    <GroupChatMessageItem
      item={item}
      selectionMode={selectionMode}
      selectedMessages={selectedMessages}
      toggleSelectMessage={toggleSelectMessage}
      setSelectedMsg={setSelectedMsg}
      setShowActionModal={setShowActionModal}
      setReplyTo={setReplyTo}
      swipeRefs={swipeRefs}
      messageInputRef={messageInputRef}
      scrollToReplyMessage={scrollToReplyMessage}
    />
  );
  const clearSelection = () => {
    setSelectedMessages([]);
    setSelectionMode(false);
  };
  const starSelected = () => {
    const ids = selectedMessages.map((m) => m.id);
    setMessages((prev) =>
      prev.map((m) => (ids.includes(m.id) ? { ...m, starred: !m.starred } : m)),
    );

    clearSelection();
  };
  return (
    <SafeAreaView
      style={{ flex: 1 }}
      edges={["top", "left", "right", "bottom"]}
    >
      <View style={[styles.container, { paddingBottom: keyboardHeight }]}>
        {selectionMode ? (
          <View style={styles.selectionHeader}>
            <TouchableOpacity onPress={clearSelection}>
              <Ionicons name="close" size={24} />
            </TouchableOpacity>
            <Text style={{ flex: 1, textAlign: "center" }}>
              {selectedMessages.length} selected
            </Text>
            <TouchableOpacity
              style={{ marginHorizontal: wp(2) }}
              onPress={starSelected}
            >
              <Ionicons name="star-outline" size={wp(6)} />
            </TouchableOpacity>
            <TouchableOpacity
              style={{ marginHorizontal: wp(2) }}
              onPress={() =>
                navigation.navigate("ForwardScreen", {
                  messages: selectedMessages,
                })
              }
            >
              <Ionicons name="arrow-redo-outline" size={wp(6)} />
            </TouchableOpacity>
            <DeleteMessagesButton selectedMessages={selectedMessages} />
          </View>
        ) : (
          <View style={styles.header}>
            <Ionicons
              onPress={() => navigation.goBack()}
              name="chevron-back"
              size={wp(7)}
            />
            <Pressable
              style={{ flexDirection: "row", flex: 1 }}
              onPress={() =>
                navigation.navigate("ChatProfileScreen", {
                  userData: item,
                })
              }
            >
              <Image source={{ uri: item?.avatar }} style={styles.avatar} />
              <View>
                <Text style={styles.name}>{item?.groupName}</Text>
                <Text style={styles.lastSeen}>
                  {`${item?.countMember} Members` || item?.type}
                </Text>
              </View>
            </Pressable>
          </View>
        )}
        <ImageBackground
          source={require("../../assets/chatBg.jpg")}
          resizeMode="cover"
          style={styles.chatBackground}
          imageStyle={styles.chatBgImage}
        >
          <View style={{ flex: 1 }}>
            <FlatList
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[COLORS.primary]}
                  tintColor={COLORS.primary}
                />
              }
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                    viewPosition: 0.5,
                  });
                }, 500);
              }}
              ListEmptyComponent={
                <>
                  <Text
                    style={{
                      alignSelf: "center",
                      padding: wp(2),
                      backgroundColor: COLORS?.primary + "12",
                      paddingHorizontal: wp(6),
                      borderRadius: wp(2),
                    }}
                  >
                    No chats
                  </Text>
                </>
              }
              ref={flatListRef}
              data={messages}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() =>
                flatListRef.current?.scrollToEnd({ animated: false })
              }
              contentContainerStyle={{
                padding: wp(3),
                paddingBottom: hp(2),
              }}
            />
          </View>
        </ImageBackground>
        <View style={styles.inputContainer}>
          {replyTo && (
            <View style={styles.replyBar}>
              <View style={styles.replyBarLine} />

              <View style={{ flex: 1 }}>
                {/* TEXT */}
                {!!replyTo.text && (
                  <Text numberOfLines={1} style={styles.replyBarText}>
                    {replyTo.text}
                  </Text>
                )}
                {/* ATTACHMENT PREVIEW */}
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
            onSend={sendMessage}
            messageInputRef={messageInputRef}
          />
        </View>

        <Modal
          visible={showActionModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowActionModal(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => {
              setShowActionModal(false);
              setSelectedMsg(null);
            }}
          >
            {/* STOP PROPAGATION AREA */}
            <View>
              <View style={styles.bubbleContainer}>
                {/* <Text style={{ color: "#fff" }}>
                  {JSON.stringify(selectedMsg?.attachment?.type)}
                </Text> */}
                <View
                  style={[
                    styles.bubble,
                    {},
                    selectedMsg?.status === "sent"
                      ? styles.sentBubble
                      : styles.receivedBubble,
                  ]}
                >
                  {selectedMsg?.attachment?.type ? (
                    <Ionicons
                      name="document-attach-outline"
                      size={wp(6)}
                      color="#fff"
                    />
                  ) : (
                    <Text numberOfLines={2} style={[styles.msgText, {}]}>
                      {selectedMsg?.text}
                    </Text>
                  )}
                </View>
              </View>
              {/* ACTION BOX (ONLY EMOJIS + ACTIONS) */}
              <View style={styles.actionBox}>
                {/* Emojis */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-around",
                  }}
                >
                  {emojis.map((e) => (
                    <Text
                      key={e}
                      onPress={() => {
                        addReaction(e);
                        setShowActionModal(false);
                      }}
                      style={{ fontSize: wp(5) }}
                    >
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
                {/* <Text>{selectedMsg?.status}</Text> */}
                {selectedMsg?.status == "sent" && (
                  <ActionBtn
                    icon="create-outline"
                    label="Edit"
                    onPress={editMsg}
                  />
                )}

                <ActionBtn
                  icon="star-outline"
                  label="Star"
                  onPress={toggleStar}
                />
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
      </View>
    </SafeAreaView>
  );
};
const ActionBtn = ({ icon, label, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.actionRow}>
    <Ionicons name={icon} size={20} color="#333" />
    <Text style={styles.actionText}>{label}</Text>
  </TouchableOpacity>
);
export default GroupChatScreen;
const styles = StyleSheet.create({
  bubbleContainer: { marginTop: wp(4), alignItems: "center" },
  bubble: { width: "50%", padding: wp(3), borderRadius: wp(3) },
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
  msgText: { fontSize: wp(3.5), color: "#ccc" },
  chatBackground: { flex: 1 },
  replyBarSubText: {
    fontSize: wp(3),
    color: "#666",
    marginTop: 2,
    fontWeight: "500",
  },
  chatBgImage: {
    opacity: 0.08,
  },
  container: { flex: 1, backgroundColor: COLORS.primary + "12" },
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
    borderWidth: wp(0.4),
    borderColor: COLORS.primary,
    marginHorizontal: wp(2),
  },
  name: { fontSize: wp(3.8), fontWeight: "600" },
  lastSeen: { fontSize: wp(2.8), color: "#777" },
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
  replyBarText: { fontSize: wp(3.2), color: "#111" },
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
