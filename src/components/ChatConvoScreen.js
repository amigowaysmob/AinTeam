// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import { useCallback, useEffect, useRef, useState } from "react";
// import {
//   Clipboard,
//   FlatList,
//   Image,
//   ImageBackground,
//   Keyboard,
//   Modal,
//   Platform,
//   Pressable,
//   RefreshControl,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { useSelector } from "react-redux";
// import { io } from "socket.io-client";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { BASE_URL, fetchData } from "./api/Api";
// import ChatInputBar from "./ChatInput";
// import ChatMessageItem from "./ChatMessageItem";
// import DeleteMessagesButton from "./DeleteButton";

// const LIMIT = 50;

// const ChatConvoScreen = ({route}) => {
//   const {item} = route?.params || {};

//   const navigation = useNavigation();
//   const flatListRef = useRef();
//   const swipeRefs = useRef(new Map());
//   const [selectionMode, setSelectionMode] = useState(false);
//   const [selectedMessages, setSelectedMessages] = useState([]);
//   const [refreshing, setRefreshing] = useState(false);
//   const [editingMessage, setEditingMessage] = useState(null);
//   const [keyboardHeight, setKeyboardHeight] = useState(0);
//   const [onlinestatus, setOnlinestatus] = useState(item?.lastSeen);
//   const profileDetails = useSelector(
//     (state) => state?.auth?.profileDetails?.data,
//   );
//   const socketRef = useRef(null);

//   // pagination for loading older messages (inverted list -> onEndReached = older msgs)
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(true);
//   const [loadingMore, setLoadingMore] = useState(false);

//   useFocusEffect(
//     useCallback(() => {
//       console.log("🔄 Screen focused - initializing socket...");

//       const socket = io("https://icspro.in", {
//         path: "/socket.io",
//         transports: ["polling", "websocket"],
//         reconnection: true,
//         reconnectionAttempts: 5,
//         timeout: 10000,
//       });

//       socketRef.current = socket;

//       socket.on("connect", () => {
//         console.log("✅ Connected to server");
//         console.log("🆔 Socket ID:", socket.id);

//         if (profileDetails?.id) {
//           socket.emit("join_user", profileDetails.id);
//         }

//         if (item?.conversationId) {
//           socket.emit("join_room", item.conversationId);
//         }
//       });

//       socket.on("connect_error", (err) => {
//         console.log("❌ Connection Error:", err.message);
//       });

//       socket.on("disconnect", (reason) => {
//         console.log("❌ Disconnected:", reason);
//       });

//       socket.on("user_online", () => {
//         console.log("🟢 User Online");
//         setOnlinestatus("Online");
//       });

//       socket.on("user_offline", (data) => {
//         console.log("⚫ User Offline:", data);
//         setOnlinestatus(data?.lastSeen || "Offline");
//       });

//       // 📩 RECEIVE MESSAGE — prepend since list is inverted (index 0 = bottom)
//       socket.on("receive_message", (data) => {
//         console.log("📩 Message received:", data);

//         const formatted = {
//           id: data._id,
//           text: data.text || "",
//           sender: data.senderId === profileDetails?.id ? "me" : "them",
//           senderName: data.senderName,
//           time: new Date(data.timestamp).toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           attachment: data.attachment,
//           status: data.status,
//           forwardedFrom: data?.forwardedFrom,
//           replyTo: data?.replyTo,
//         };

//         setMessages((prev) => {
//           const exists = prev.some((m) => m.id === formatted.id);
//           if (exists) return prev;
//           return [formatted, ...prev]; // prepend, no scrollToEnd needed
//         });
//       });

//       socket.emit("test_event", {msg: "Hello from client"});

//       return () => {
//         console.log("🧹 Cleaning up socket...");
//         socket.disconnect();
//         socketRef.current = null;
//       };
//     }, [profileDetails?.id, item?.conversationId]),
//   );

//   useEffect(() => {
//     const showEvent =
//       Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
//     const hideEvent =
//       Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

//     const showSub = Keyboard.addListener(showEvent, (e) => {
//       setKeyboardHeight(e.endCoordinates.height);
//       // inverted list: no need to scrollToEnd on keyboard show, bottom stays anchored
//     });

//     const hideSub = Keyboard.addListener(hideEvent, () => {
//       setKeyboardHeight(0);
//     });

//     return () => {
//       showSub.remove();
//       hideSub.remove();
//     };
//   }, []);

//   useEffect(() => {
//     getMessagesList(1, false);
//   }, []);

//   const emojis = ["❤️", "😂", "😮", "😢"];

//   // pageNum/append let this double as both initial load and "load older" pagination
//   const getMessagesList = async (pageNum = 1, append = false) => {
//     try {
//       const response = await fetchData("chat-messages", "POST", {
//         companyId: profileDetails?.companyId,
//         userId: profileDetails?.id,
//         limit: LIMIT,
//         page: pageNum,
//         search: "",
//         conversationId: item?.conversationId,
//       });

//       console.log(response,"test1-------");
      
//       if (response?.success) {
//         const formattedMessages = response.messages.map((msg) => ({
//           id: msg._id,
//           text: msg.text || "",
//           reaction: msg.reactions || "",
//           sender: msg.senderId == profileDetails?.id ? "me" : "them",
//           senderName: msg.senderName,
//           time: new Date(msg.timestamp).toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           starred: false,
//           replyTo: msg?.replyTo,
//           attachment: msg.attachment,
//           status: msg.senderId === profileDetails?.id ? "sent" : "them",
//           readBy: msg.readBy || [],
//           deleted: msg?.deletedFor?.length || msg?.deletedForAll ? true : false,
//           edited: msg?.edited ? true : false,
//           forwardedFrom: msg?.forwardedFrom,
//         }));

//         // NOTE: if your backend already returns newest-first (sort: timestamp -1),
//         // remove the .reverse() below. If it returns oldest-first, keep it —
//         // inverted FlatList needs data ordered newest-first (index 0 = bottom).
//         const ordered = formattedMessages.reverse();

//         setHasMore(formattedMessages.length === LIMIT);
//         setMessages((prev) => (append ? [...prev, ...ordered] : ordered));
//       }
//     } catch (err) {}
//   };

//   const loadOlderMessages = () => {
//     if (!hasMore || loadingMore) return;
//     setLoadingMore(true);
//     const nextPage = page + 1;
//     getMessagesList(nextPage, true).finally(() => {
//       setPage(nextPage);
//       setLoadingMore(false);
//     });
//   };

//   const isSent = selectedMsg?.senderId === profileDetails?.id;
//   const [messages, setMessages] = useState([]);
//   const [inputText, setInputText] = useState("");
//   const [replyTo, setReplyTo] = useState(null);
//   const [activeReactionMsg, setActiveReactionMsg] = useState(null);
//   const messageInputRef = useRef(null);

//   const toggleSelectMessage = (msg) => {
//     if (!msg?.id) return;
//     setSelectedMessages((prev) => {
//       const exists = prev.find((m) => m.id === msg.id);
//       let updated;
//       if (exists) {
//         updated = prev.filter((m) => m.id !== msg.id);
//       } else {
//         updated = [...prev, msg];
//       }
//       setSelectionMode(updated.length > 0);
//       return updated;
//     });
//   };

//   const [selectedMsg, setSelectedMsg] = useState(null);
//   const [showActionModal, setShowActionModal] = useState(false);

//   const updateMessage = async (text) => {
//     try {
//       const response = await fetchData("chat-edit-message", "POST", {
//         messageId: editingMessage.id,
//         userId: profileDetails.id,
//         text,
//       });
//       if (response.success) {
//         setMessages((prev) =>
//           prev.map((msg) =>
//             msg.id === editingMessage.id
//               ? {
//                   ...msg,
//                   text,
//                   edited: true,
//                 }
//               : msg,
//           ),
//         );
//         setEditingMessage(null);
//         setInputText("");
//       }
//     } catch (err) {}
//   };

//   const addReaction = async (emoji) => {
//     if (!selectedMsg) return;
//     try {
//       const response = await fetchData("chat-react-message", "POST", {
//         messageId: selectedMsg.id,
//         userId: profileDetails.id,
//         emoji: emoji,
//       });
//       if (response.success) {
//         setMessages((prev) =>
//           prev.map((msg) =>
//             msg.id === selectedMsg.id
//               ? {
//                   ...msg,
//                   reaction: {
//                     ...(msg.reaction || {}),
//                     [emoji]: [
//                       ...((msg.reaction || {})[emoji] || []),
//                       profileDetails.id,
//                     ],
//                   },
//                 }
//               : msg,
//           ),
//         );
//         setShowActionModal(false);
//         setSelectedMsg(null);
//       }
//     } catch (e) {}
//   };

//   const onRefresh = async () => {
//     setRefreshing(true);
//     try {
//       // pull-to-refresh reloads from page 1 (inverted list: pull-to-refresh
//       // gesture is at the top physically, which is the START of the list here)
//       setPage(1);
//       await getMessagesList(1, false);
//     } catch (error) {
//     } finally {
//       setRefreshing(false);
//     }
//   };

//   const sendMessage = async (data = {}) => {
//     const text = (data.text ?? inputText).trim();
//     if (!text && !data.uri) return;
//     setInputText("");
//     const tempId = Date.now().toString();
//     try {
//       const formData = new FormData();
//       formData.append("companyId", profileDetails?.companyId);
//       formData.append("userId", profileDetails?.id);
//       formData.append("conversationId", item?.conversationId);
//       formData.append("text", text);
//       if (replyTo) {
//         formData.append("replyTo", JSON.stringify(replyTo));
//       }
//       if (data.uri) {
//         let fileName = data.uri.split("/").pop();
//         let mimeType = "application/octet-stream";
//         switch (data.type) {
//           case "image":
//             mimeType = "image/jpeg";
//             break;

//           case "video":
//             mimeType = "video/mp4";
//             break;

//           case "audio":
//             mimeType = "audio/m4a";
//             break;

//           case "file":
//             mimeType = "application/octet-stream";
//             break;
//         }
//         formData.append("file", {
//           uri: data.uri,
//           name: fileName,
//           type: mimeType,
//         });
//       }
//       const response = await fetch(`${BASE_URL}chat-send-message`, {
//         method: "POST",
//         headers: {
//           Accept: "application/json",
//         },
//         body: formData,
//       });

//       const result = await response.json();
//       if (result.success) {
//         console.log("Uploaded",JSON.stringify(result, null,2));
//       } else {
//         console.log("Upload failed", result);
//       }
//     } catch (e) {
//       console.log("Send Error", e);
//     } finally {
//       setReplyTo(null);
//       setSelectedMsg(null);
//     }
//   };

//   const toggleStar = () => {
//     if (!selectedMsg?.id) return;
//     setMessages((prev) =>
//       prev.map((m) =>
//         m.id === selectedMsg.id ? {...m, starred: !m.starred} : m,
//       ),
//     );
//     setShowActionModal(false);
//     setSelectedMsg(null);
//   };

//   const scrollToReplyMessage = (replyMessageId) => {
//     const index = messages.findIndex((msg) => msg.id === replyMessageId);
//     if (index === -1) {
//       console.log("Reply message not found:", replyMessageId);
//       return;
//     }
//     flatListRef.current?.scrollToIndex({
//       index,
//       animated: true,
//       viewPosition: 0.5,
//     });
//   };

//   const deleteMsg = () => {
//     if (!selectedMsg?.id) return;
//     setMessages((prev) => prev.filter((m) => m.id !== selectedMsg.id));
//     setShowActionModal(false);
//     setSelectedMsg(null);
//   };

//   const copyMsg = () => {
//     if (!selectedMsg?.text) return;
//     Clipboard.setString(selectedMsg.text);
//     setShowActionModal(false);
//     setSelectedMsg(null);
//   };

//   const editMsg = () => {
//     if (!selectedMsg?.id) return;
//     setEditingMessage(selectedMsg);
//     setInputText(selectedMsg.text);
//     setShowActionModal(false);
//     setSelectedMsg(null);

//     setTimeout(() => {
//       messageInputRef.current?.focus();
//     }, 100);
//   };

//   const renderItem = ({item}) => (
//     <ChatMessageItem
//       item={item}
//       selectionMode={selectionMode}
//       selectedMessages={selectedMessages}
//       toggleSelectMessage={toggleSelectMessage}
//       setSelectedMsg={setSelectedMsg}
//       setShowActionModal={setShowActionModal}
//       setReplyTo={setReplyTo}
//       swipeRefs={swipeRefs}
//       messageInputRef={messageInputRef}
//       PROFILE_ID={profileDetails?.id}
//       scrollToReplyMessage={scrollToReplyMessage}
//     />
//   );

//   const clearSelection = () => {
//     setSelectedMessages([]);
//     setSelectionMode(false);
//   };

//   const onDeleteSuccess = () => {
//     clearSelection();
//     setPage(1);
//     getMessagesList(1, false);
//   };

//   const starSelected = () => {
//     const ids = selectedMessages.map((m) => m.id);
//     setMessages((prev) =>
//       prev.map((m) => (ids.includes(m.id) ? {...m, starred: !m.starred} : m)),
//     );
//     clearSelection();
//   };

//   const handlereply = async () => {
//     setShowActionModal(false);
//     setReplyTo(selectedMsg);
//   };

//   return (
//     <SafeAreaView style={{flex: 1}} edges={["top", "left", "right", "bottom"]}>
//       <View style={[styles.container, {paddingBottom: keyboardHeight}]}>
//         {selectionMode ? (
//           <View style={styles.selectionHeader}>
//             <TouchableOpacity onPress={clearSelection}>
//               <Ionicons name="close" size={24} />
//             </TouchableOpacity>
//             <Text style={{flex: 1, textAlign: "center"}}>
//               {selectedMessages.length} selected
//             </Text>
//             <TouchableOpacity
//               style={{marginHorizontal: wp(2)}}
//               onPress={() =>
//                 navigation.navigate("ForwardScreen", {
//                   messages: selectedMessages,
//                 })
//               }>
//               <Ionicons name="arrow-redo-outline" size={wp(6)} />
//             </TouchableOpacity>
//             <DeleteMessagesButton
//               canDeleteForEveryone={selectedMessages.every(
//                 (msg) => msg.sender === "me",
//               )}
//               selectedMessages={selectedMessages}
//               onRefresh={onDeleteSuccess}
//             />
//           </View>
//         ) : (
//           <View style={styles.header}>
//             <Ionicons
//               onPress={() => navigation.goBack()}
//               name="chevron-back"
//               size={wp(7)}
//             />
//             <Pressable
//               style={{flexDirection: "row", flex: 1}}
//               onPress={() =>
//                 navigation.navigate("ChatProfileScreen", {
//                   userData: item,
//                 })
//               }>
//               <Image
//                 source={
//                   item?.avatar
//                     ? {uri: item.avatar}
//                     : require("../../assets/profile.png")
//                 }
//                 style={styles.avatar}
//               />
//               <View>
//                 <Text style={styles.name}>{item?.name}</Text>
//                 <Text style={styles.lastSeen}>{onlinestatus || "Online"}</Text>
//               </View>
//             </Pressable>
//           </View>
//         )}

//         <ImageBackground
//           source={require("../../assets/chatBg.jpg")}
//           resizeMode="cover"
//           style={styles.chatBackground}
//           imageStyle={styles.chatBgImage}>
//           <View style={{flex: 1, paddingBottom: hp(2)}}>
//             <FlatList
//               inverted
//               refreshControl={
//                 <RefreshControl
//                   refreshing={refreshing}
//                   onRefresh={onRefresh}
//                   colors={[COLORS.primary]}
//                   tintColor={COLORS.primary}
//                 />
//               }
//               ListEmptyComponent={
//                 <View >
//                   <Text
//                     style={{
//                       alignSelf: "center",
//                       padding: wp(2),
//                       backgroundColor: COLORS?.primary + "12",
//                       paddingHorizontal: wp(6),
//                       borderRadius: wp(2),
//                     }}>
//                     No chats
//                   </Text>
//                 </View>
//               }
//               ref={flatListRef}
//               data={messages}
//               renderItem={renderItem}
//               keyExtractor={(item) => item.id}
//               keyboardShouldPersistTaps="handled"
//               onEndReached={loadOlderMessages}
//               onEndReachedThreshold={0.3}
//               onScrollToIndexFailed={(info) => {
//                 setTimeout(() => {
//                   flatListRef.current?.scrollToIndex({
//                     index: info.index,
//                     animated: true,
//                     viewPosition: 0.5,
//                   });
//                 }, 500);
//               }}
//               contentContainerStyle={{
//                 padding: wp(3),
//                 paddingBottom: hp(2),
//               }}
//               // perf tuning — trims off-screen rows and batch sizes for smoother scroll
//               initialNumToRender={20}
//               maxToRenderPerBatch={20}
//               windowSize={10}
//               removeClippedSubviews={Platform.OS === "android"}
//             />
//           </View>
//         </ImageBackground>
//         <View style={styles.inputContainer}>
//           {replyTo && (
//             <View style={styles.replyBar}>
//               <View style={styles.replyBarLine} />
//               <View style={{flex: 1}}>
//                 {!!replyTo.text && (
//                   <Text numberOfLines={1} style={styles.replyBarText}>
//                     {replyTo.text}
//                   </Text>
//                 )}
//                 {replyTo.attachment && (
//                   <Text numberOfLines={1} style={styles.replyBarSubText}>
//                     {replyTo.attachment.type === "image" && "📷 Photo"}
//                     {replyTo.attachment.type === "video" && "🎥 Video"}
//                     {replyTo.attachment.type === "audio" && "🎤 Voice Message"}
//                     {replyTo.attachment.type === "document" &&
//                       (replyTo.attachment.name || "📄 Document")}
//                   </Text>
//                 )}
//               </View>
//               <TouchableOpacity onPress={() => setReplyTo(null)}>
//                 <Ionicons name="close" size={20} />
//               </TouchableOpacity>
//             </View>
//           )}
//           <ChatInputBar
//             inputText={inputText}
//             setInputText={setInputText}
//             onSend={(item) => sendMessage(item)}
//             messageInputRef={messageInputRef}
//           />
//         </View>
//       </View>
//       <Modal
//         visible={showActionModal}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setShowActionModal(false)}>
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => {
//             setShowActionModal(false);
//             setSelectedMsg(null);
//           }}>
//           <View>
//             <View style={styles.bubbleContainer}>
//               <View
//                 style={[
//                   styles.bubble,
//                   selectedMsg?.status === "sent"
//                     ? styles.sentBubble
//                     : styles.receivedBubble,
//                 ]}>
//                 {selectedMsg?.attachment?.type ? (
//                   <Text
//                     style={[
//                       {
//                         color:
//                           selectedMsg?.status !== "sent" ? "#000" : "#ffff",
//                       },
//                     ]}>
//                     <Ionicons
//                       name="document-attach-outline"
//                       size={wp(4)}
//                       color={selectedMsg?.status !== "sent" ? "#000" : "#ffff"}
//                     />
//                     {selectedMsg?.attachment?.type}
//                   </Text>
//                 ) : (
//                   <Text numberOfLines={2} style={[styles.msgText, {}]}>
//                     {selectedMsg?.text}
//                   </Text>
//                 )}
//               </View>
//             </View>
//             <View style={styles.actionBox}>
//               <View
//                 style={{
//                   flexDirection: "row",
//                   justifyContent: "space-around",
//                 }}>
//                 {emojis.map((e) => (
//                   <Text
//                     key={e}
//                     onPress={() => {
//                       addReaction(e);
//                       setShowActionModal(false);
//                     }}
//                     style={{fontSize: wp(5)}}>
//                     {e}
//                   </Text>
//                 ))}
//               </View>
//               <View
//                 style={{
//                   height: 1,
//                   backgroundColor: "#eee",
//                   marginVertical: wp(2),
//                 }}
//               />
//               {selectedMsg?.status === "sent" && (
//                 <ActionBtn
//                   icon="create-outline"
//                   label="Edit"
//                   onPress={editMsg}
//                 />
//               )}
//               <ActionBtn
//                 icon="arrow-redo-outline"
//                 label="Reply"
//                 onPress={handlereply}
//               />
//               <ActionBtn icon="copy-outline" label="Copy" onPress={copyMsg} />
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// const ActionBtn = ({icon, label, onPress}) => (
//   <TouchableOpacity onPress={onPress} style={styles.actionRow}>
//     <Ionicons name={icon} size={20} color="#333" />
//     <Text style={styles.actionText}>{label}</Text>
//   </TouchableOpacity>
// );

// export default ChatConvoScreen;

// const styles = StyleSheet.create({
//   bubbleContainer: {marginTop: wp(4), alignItems: "center"},
//   bubble: {width: "50%", padding: wp(3), borderRadius: wp(3)},
//   sentBubble: {
//     backgroundColor: COLORS.primary,
//     alignSelf: "flex-end",
//     borderTopRightRadius: 2,
//   },
//   receivedBubble: {
//     backgroundColor: "#fff",
//     alignSelf: "flex-start",
//     borderTopLeftRadius: 2,
//   },
//   msgText: {fontSize: wp(3.5), color: "#ccc"},
//   chatBackground: {flex: 1},
//   replyBarSubText: {
//     fontSize: wp(3),
//     color: "#666",
//     marginTop: 2,
//     fontWeight: "500",
//   },
//   chatBgImage: {
//     opacity: 0.09,
//   },
//   container: {flex: 1, backgroundColor: COLORS.primary + "12"},
//   header: {
//     height: hp(8),
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: wp(4),
//     borderBottomWidth: 0.5,
//     borderColor: COLORS.primary + "22",
//   },
//   avatar: {
//     width: wp(10),
//     height: wp(10),
//     borderRadius: wp(5),
//     marginHorizontal: wp(2),
//   },
//   name: {fontSize: wp(3.8), fontWeight: "600"},
//   lastSeen: {fontSize: wp(2.8), color: "#777"},
//   selectionHeader: {
//     height: hp(8),
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingHorizontal: wp(3),
//     backgroundColor: "#fff",
//   },

//   inputContainer: {
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderColor: "#eee",
//   },
//   replyBar: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: wp(2),
//     paddingVertical: wp(4),
//     backgroundColor: "#f1f1f1",
//   },
//   replyBarLine: {
//     width: 4,
//     height: "100%",
//     backgroundColor: COLORS.primary,
//     marginRight: wp(2),
//     borderRadius: 2,
//   },
//   replyBarText: {fontSize: wp(3.2), color: "#111"},
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.75)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   actionBox: {
//     width: wp(60),
//     marginTop: wp(3),
//     backgroundColor: "#fff",
//     borderRadius: wp(4),
//     paddingVertical: wp(2),
//     elevation: 10,
//   },
//   actionRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: wp(3),
//     borderBottomWidth: 0.5,
//     borderColor: "#eee",
//   },
//   actionText: {
//     marginLeft: wp(3),
//     fontSize: wp(3.5),
//     color: "#333",
//   },
// });



// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import { useCallback, useEffect, useRef, useState } from "react";
// import {
//   Clipboard,
//   FlatList,
//   Image,
//   ImageBackground,
//   Keyboard,
//   Modal,
//   Platform,
//   Pressable,
//   RefreshControl,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { useSelector } from "react-redux";
// import { io } from "socket.io-client";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { BASE_URL, fetchData } from "./api/Api";
// import ChatInputBar from "./ChatInput";
// import ChatMessageItem from "./ChatMessageItem";
// import DeleteMessagesButton from "./DeleteButton";

// const LIMIT = 50;

// const ChatConvoScreen = ({route}) => {
//   const {item} = route?.params || {};

//   const navigation = useNavigation();
//   const flatListRef = useRef();
//   const swipeRefs = useRef(new Map());
//   const [selectionMode, setSelectionMode] = useState(false);
//   const [selectedMessages, setSelectedMessages] = useState([]);
//   const [refreshing, setRefreshing] = useState(false);
//   const [editingMessage, setEditingMessage] = useState(null);
//   const [keyboardHeight, setKeyboardHeight] = useState(0);
//   const [onlinestatus, setOnlinestatus] = useState(item?.lastSeen);
//   const profileDetails = useSelector(
//     (state) => state?.auth?.profileDetails?.data,
//   );
//   const socketRef = useRef(null);

//   // pagination for loading older messages (inverted list -> onEndReached = older msgs)
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(true);
//   const [loadingMore, setLoadingMore] = useState(false);

//   useFocusEffect(
//     useCallback(() => {
//       console.log("🔄 Screen focused - initializing socket...");

//       const socket = io("https://icspro.in", {
//         path: "/socket.io",
//         transports: ["polling", "websocket"],
//         reconnection: true,
//         reconnectionAttempts: 5,
//         timeout: 10000,
//       });

//       socketRef.current = socket;

//       socket.on("connect", () => {
//         console.log("✅ Connected to server");
//         console.log("🆔 Socket ID:", socket.id);

//         if (profileDetails?.id) {
//           socket.emit("join_user", profileDetails.id);
//         }

//         if (item?.conversationId) {
//           socket.emit("join_room", item.conversationId);
//         }
//       });

//       socket.on("connect_error", (err) => {
//         console.log("❌ Connection Error:", err.message);
//       });

//       socket.on("disconnect", (reason) => {
//         console.log("❌ Disconnected:", reason);
//       });

//       socket.on("user_online", () => {
//         console.log("🟢 User Online");
//         setOnlinestatus("Online");
//       });

//       socket.on("user_offline", (data) => {
//         console.log("⚫ User Offline:", data);
//         setOnlinestatus(data?.lastSeen || "Offline");
//       });

//       // 📩 RECEIVE MESSAGE — prepend since list is inverted (index 0 = bottom)
//       socket.on("receive_message", (data) => {
//         console.log("📩 Message received:", data);

//         const formatted = {
//           id: data._id,
//           text: data.text || "",
//           sender: data.senderId === profileDetails?.id ? "me" : "them",
//           senderName: data.senderName,
//           time: new Date(data.timestamp).toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           attachment: data.attachment,
//           status: data.status,
//           forwardedFrom: data?.forwardedFrom,
//           replyTo: data?.replyTo,
//         };

//         setMessages((prev) => {
//           const exists = prev.some((m) => m.id === formatted.id);
//           if (exists) return prev;
//           return [formatted, ...prev]; // prepend, no scrollToEnd needed
//         });
//       });

//       socket.emit("test_event", {msg: "Hello from client"});

//       return () => {
//         console.log("🧹 Cleaning up socket...");
//         socket.disconnect();
//         socketRef.current = null;
//       };
//     }, [profileDetails?.id, item?.conversationId]),
//   );

//   useEffect(() => {
//     const showEvent =
//       Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
//     const hideEvent =
//       Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

//     const showSub = Keyboard.addListener(showEvent, (e) => {
//       setKeyboardHeight(e.endCoordinates.height);
//       // inverted list: no need to scrollToEnd on keyboard show, bottom stays anchored
//     });

//     const hideSub = Keyboard.addListener(hideEvent, () => {
//       setKeyboardHeight(0);
//     });

//     return () => {
//       showSub.remove();
//       hideSub.remove();
//     };
//   }, []);

//   useEffect(() => {
//     getMessagesList(1, false);
//   }, []);

//   const emojis = ["❤️", "😂", "😮", "😢"];

//   // pageNum/append let this double as both initial load and "load older" pagination
//   const getMessagesList = async (pageNum = 1, append = false) => {
//     try {
//       const response = await fetchData("chat-messages", "POST", {
//         companyId: profileDetails?.companyId,
//         userId: profileDetails?.id,
//         limit: LIMIT,
//         page: pageNum,
//         search: "",
//         conversationId: item?.conversationId,
//       });

//       console.log(response,"test1-------");
      
//       if (response?.success) {
//         const formattedMessages = response.messages.map((msg) => ({
//           id: msg._id,
//           text: msg.text || "",
//           reaction: msg.reactions || "",
//           sender: msg.senderId == profileDetails?.id ? "me" : "them",
//           senderName: msg.senderName,
//           time: new Date(msg.timestamp).toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           starred: false,
//           replyTo: msg?.replyTo,
//           attachment: msg.attachment,
//           status: msg.senderId === profileDetails?.id ? "sent" : "them",
//           readBy: msg.readBy || [],
//           deleted: msg?.deletedFor?.length || msg?.deletedForAll ? true : false,
//           edited: msg?.edited ? true : false,
//           forwardedFrom: msg?.forwardedFrom,
//         }));

//         // NOTE: if your backend already returns newest-first (sort: timestamp -1),
//         // remove the .reverse() below. If it returns oldest-first, keep it —
//         // inverted FlatList needs data ordered newest-first (index 0 = bottom).
//         const ordered = formattedMessages.reverse();

//         setHasMore(formattedMessages.length === LIMIT);
//         setMessages((prev) => (append ? [...prev, ...ordered] : ordered));
//       }
//     } catch (err) {}
//   };

//   const loadOlderMessages = () => {
//     if (!hasMore || loadingMore) return;
//     setLoadingMore(true);
//     const nextPage = page + 1;
//     getMessagesList(nextPage, true).finally(() => {
//       setPage(nextPage);
//       setLoadingMore(false);
//     });
//   };

//   const isSent = selectedMsg?.senderId === profileDetails?.id;
//   const [messages, setMessages] = useState([]);
//   const [inputText, setInputText] = useState("");
//   const [replyTo, setReplyTo] = useState(null);
//   const [activeReactionMsg, setActiveReactionMsg] = useState(null);
//   const messageInputRef = useRef(null);

//   const toggleSelectMessage = (msg) => {
//     if (!msg?.id) return;
//     setSelectedMessages((prev) => {
//       const exists = prev.find((m) => m.id === msg.id);
//       let updated;
//       if (exists) {
//         updated = prev.filter((m) => m.id !== msg.id);
//       } else {
//         updated = [...prev, msg];
//       }
//       setSelectionMode(updated.length > 0);
//       return updated;
//     });
//   };

//   const [selectedMsg, setSelectedMsg] = useState(null);
//   const [showActionModal, setShowActionModal] = useState(false);

//   const updateMessage = async (text) => {
//     try {
//       const response = await fetchData("chat-edit-message", "POST", {
//         messageId: editingMessage.id,
//         userId: profileDetails.id,
//         text,
//       });
//       if (response.success) {
//         setMessages((prev) =>
//           prev.map((msg) =>
//             msg.id === editingMessage.id
//               ? {
//                   ...msg,
//                   text,
//                   edited: true,
//                 }
//               : msg,
//           ),
//         );
//         setEditingMessage(null);
//         setInputText("");
//       }
//     } catch (err) {}
//   };

//   const addReaction = async (emoji) => {
//     if (!selectedMsg) return;
//     try {
//       const response = await fetchData("chat-react-message", "POST", {
//         messageId: selectedMsg.id,
//         userId: profileDetails.id,
//         emoji: emoji,
//       });
//       if (response.success) {
//         setMessages((prev) =>
//           prev.map((msg) =>
//             msg.id === selectedMsg.id
//               ? {
//                   ...msg,
//                   reaction: {
//                     ...(msg.reaction || {}),
//                     [emoji]: [
//                       ...((msg.reaction || {})[emoji] || []),
//                       profileDetails.id,
//                     ],
//                   },
//                 }
//               : msg,
//           ),
//         );
//         setShowActionModal(false);
//         setSelectedMsg(null);
//       }
//     } catch (e) {}
//   };

//   const onRefresh = async () => {
//     setRefreshing(true);
//     try {
//       // pull-to-refresh reloads from page 1 (inverted list: pull-to-refresh
//       // gesture is at the top physically, which is the START of the list here)
//       setPage(1);
//       await getMessagesList(1, false);
//     } catch (error) {
//     } finally {
//       setRefreshing(false);
//     }
//   };

//   const sendMessage = async (data = {}) => {
//     const text = (data.text ?? inputText).trim();
//     if (!text && !data.uri) return;
//     setInputText("");
//     const tempId = Date.now().toString();
//     try {
//       const formData = new FormData();
//       formData.append("companyId", profileDetails?.companyId);
//       formData.append("userId", profileDetails?.id);
//       formData.append("conversationId", item?.conversationId);
//       formData.append("text", text);
//       if (replyTo) {
//         formData.append("replyTo", JSON.stringify(replyTo));
//       }
//       if (data.uri) {
//         let fileName = data.uri.split("/").pop();
//         let mimeType = "application/octet-stream";
//         switch (data.type) {
//           case "image":
//             mimeType = "image/jpeg";
//             break;

//           case "video":
//             mimeType = "video/mp4";
//             break;

//           case "audio":
//             mimeType = "audio/m4a";
//             break;

//           case "file":
//             mimeType = "application/octet-stream";
//             break;
//         }
//         formData.append("file", {
//           uri: data.uri,
//           name: fileName,
//           type: mimeType,
//         });
//       }
//       const response = await fetch(`${BASE_URL}chat-send-message`, {
//         method: "POST",
//         headers: {
//           Accept: "application/json",
//         },
//         body: formData,
//       });

//       const result = await response.json();
//       if (result.success) {
//         console.log("Uploaded",JSON.stringify(result, null,2));
//       } else {
//         console.log("Upload failed", result);
//       }
//     } catch (e) {
//       console.log("Send Error", e);
//     } finally {
//       setReplyTo(null);
//       setSelectedMsg(null);
//     }
//   };

//   const toggleStar = () => {
//     if (!selectedMsg?.id) return;
//     setMessages((prev) =>
//       prev.map((m) =>
//         m.id === selectedMsg.id ? {...m, starred: !m.starred} : m,
//       ),
//     );
//     setShowActionModal(false);
//     setSelectedMsg(null);
//   };

//   const scrollToReplyMessage = (replyMessageId) => {
//     const index = messages.findIndex((msg) => msg.id === replyMessageId);
//     if (index === -1) {
//       console.log("Reply message not found:", replyMessageId);
//       return;
//     }
//     flatListRef.current?.scrollToIndex({
//       index,
//       animated: true,
//       viewPosition: 0.5,
//     });
//   };

//   const deleteMsg = () => {
//     if (!selectedMsg?.id) return;
//     setMessages((prev) => prev.filter((m) => m.id !== selectedMsg.id));
//     setShowActionModal(false);
//     setSelectedMsg(null);
//   };

//   const copyMsg = () => {
//     if (!selectedMsg?.text) return;
//     Clipboard.setString(selectedMsg.text);
//     setShowActionModal(false);
//     setSelectedMsg(null);
//   };

//   const editMsg = () => {
//     if (!selectedMsg?.id) return;
//     setEditingMessage(selectedMsg);
//     setInputText(selectedMsg.text);
//     setShowActionModal(false);
//     setSelectedMsg(null);

//     setTimeout(() => {
//       messageInputRef.current?.focus();
//     }, 100);
//   };

//   const renderItem = ({item}) => (
//     <ChatMessageItem
//       item={item}
//       selectionMode={selectionMode}
//       selectedMessages={selectedMessages}
//       toggleSelectMessage={toggleSelectMessage}
//       setSelectedMsg={setSelectedMsg}
//       setShowActionModal={setShowActionModal}
//       setReplyTo={setReplyTo}
//       swipeRefs={swipeRefs}
//       messageInputRef={messageInputRef}
//       PROFILE_ID={profileDetails?.id}
//       scrollToReplyMessage={scrollToReplyMessage}
//     />
//   );

//   const clearSelection = () => {
//     setSelectedMessages([]);
//     setSelectionMode(false);
//   };

//   const onDeleteSuccess = () => {
//     clearSelection();
//     setPage(1);
//     getMessagesList(1, false);
//   };

//   const starSelected = () => {
//     const ids = selectedMessages.map((m) => m.id);
//     setMessages((prev) =>
//       prev.map((m) => (ids.includes(m.id) ? {...m, starred: !m.starred} : m)),
//     );
//     clearSelection();
//   };

//   const handlereply = async () => {
//     setShowActionModal(false);
//     setReplyTo(selectedMsg);
//   };

//   return (
//     <SafeAreaView style={{flex: 1}} edges={["top", "left", "right", "bottom"]}>
//       <View style={[styles.container, {paddingBottom: keyboardHeight}]}>
//         {selectionMode ? (
//           <View style={styles.selectionHeader}>
//             <TouchableOpacity onPress={clearSelection}>
//               <Ionicons name="close" size={24} />
//             </TouchableOpacity>
//             <Text style={{flex: 1, textAlign: "center"}}>
//               {selectedMessages.length} selected
//             </Text>
//             <TouchableOpacity
//               style={{marginHorizontal: wp(2)}}
//               onPress={() =>
//                 navigation.navigate("ForwardScreen", {
//                   messages: selectedMessages,
//                 })
//               }>
//               <Ionicons name="arrow-redo-outline" size={wp(6)} />
//             </TouchableOpacity>
//             <DeleteMessagesButton
//               canDeleteForEveryone={selectedMessages.every(
//                 (msg) => msg.sender === "me",
//               )}
//               selectedMessages={selectedMessages}
//               onRefresh={onDeleteSuccess}
//             />
//           </View>
//         ) : (
//           <View style={styles.header}>
//             <Ionicons
//               onPress={() => navigation.goBack()}
//               name="chevron-back"
//               size={wp(7)}
//             />
//             <Pressable
//               style={{flexDirection: "row", flex: 1}}
//               onPress={() =>
//                 navigation.navigate("ChatProfileScreen", {
//                   userData: item,
//                 })
//               }>
//               <Image
//                 source={
//                   item?.avatar
//                     ? {uri: item.avatar}
//                     : require("../../assets/profile.png")
//                 }
//                 style={styles.avatar}
//               />
//               <View>
//                 <Text style={styles.name}>{item?.name}</Text>
//                 <Text style={styles.lastSeen}>{onlinestatus || "Online"}</Text>
//               </View>
//             </Pressable>
//           </View>
//         )}

//         <ImageBackground
//           source={require("../../assets/chatBg.jpg")}
//           resizeMode="cover"
//           style={styles.chatBackground}
//           imageStyle={styles.chatBgImage}>
//           <View style={{flex: 1, paddingBottom: hp(2)}}>
//             <FlatList
//               inverted
//               refreshControl={
//                 <RefreshControl
//                   refreshing={refreshing}
//                   onRefresh={onRefresh}
//                   colors={[COLORS.primary]}
//                   tintColor={COLORS.primary}
//                 />
//               }
//               ListEmptyComponent={
//                 <View >
//                   <Text
//                     style={{
//                       alignSelf: "center",
//                       padding: wp(2),
//                       backgroundColor: COLORS?.primary + "12",
//                       paddingHorizontal: wp(6),
//                       borderRadius: wp(2),
//                     }}>
//                     No chats
//                   </Text>
//                 </View>
//               }
//               ref={flatListRef}
//               data={messages}
//               renderItem={renderItem}
//               keyExtractor={(item) => item.id}
//               keyboardShouldPersistTaps="handled"
//               onEndReached={loadOlderMessages}
//               onEndReachedThreshold={0.3}
//               onScrollToIndexFailed={(info) => {
//                 setTimeout(() => {
//                   flatListRef.current?.scrollToIndex({
//                     index: info.index,
//                     animated: true,
//                     viewPosition: 0.5,
//                   });
//                 }, 500);
//               }}
//               contentContainerStyle={{
//                 padding: wp(3),
//                 paddingBottom: hp(2),
//               }}
//               // perf tuning — trims off-screen rows and batch sizes for smoother scroll
//               initialNumToRender={20}
//               maxToRenderPerBatch={20}
//               windowSize={10}
//               removeClippedSubviews={Platform.OS === "android"}
//             />
//           </View>
//         </ImageBackground>
//         <View style={styles.inputContainer}>
//           {replyTo && (
//             <View style={styles.replyBar}>
//               <View style={styles.replyBarLine} />
//               <View style={{flex: 1}}>
//                 {!!replyTo.text && (
//                   <Text numberOfLines={1} style={styles.replyBarText}>
//                     {replyTo.text}
//                   </Text>
//                 )}
//                 {replyTo.attachment && (
//                   <Text numberOfLines={1} style={styles.replyBarSubText}>
//                     {replyTo.attachment.type === "image" && "📷 Photo"}
//                     {replyTo.attachment.type === "video" && "🎥 Video"}
//                     {replyTo.attachment.type === "audio" && "🎤 Voice Message"}
//                     {replyTo.attachment.type === "document" &&
//                       (replyTo.attachment.name || "📄 Document")}
//                   </Text>
//                 )}
//               </View>
//               <TouchableOpacity onPress={() => setReplyTo(null)}>
//                 <Ionicons name="close" size={20} />
//               </TouchableOpacity>
//             </View>
//           )}
//           <ChatInputBar
//             inputText={inputText}
//             setInputText={setInputText}
//             onSend={(item) => sendMessage(item)}
//             messageInputRef={messageInputRef}
//           />
//         </View>
//       </View>
//       <Modal
//         visible={showActionModal}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setShowActionModal(false)}>
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => {
//             setShowActionModal(false);
//             setSelectedMsg(null);
//           }}>
//           <View>
//             <View style={styles.bubbleContainer}>
//               <View
//                 style={[
//                   styles.bubble,
//                   selectedMsg?.status === "sent"
//                     ? styles.sentBubble
//                     : styles.receivedBubble,
//                 ]}>
//                 {selectedMsg?.attachment?.type ? (
//                   <Text
//                     style={[
//                       {
//                         color:
//                           selectedMsg?.status !== "sent" ? "#000" : "#ffff",
//                       },
//                     ]}>
//                     <Ionicons
//                       name="document-attach-outline"
//                       size={wp(4)}
//                       color={selectedMsg?.status !== "sent" ? "#000" : "#ffff"}
//                     />
//                     {selectedMsg?.attachment?.type}
//                   </Text>
//                 ) : (
//                   <Text numberOfLines={2} style={[styles.msgText, {}]}>
//                     {selectedMsg?.text}
//                   </Text>
//                 )}
//               </View>
//             </View>
//             <View style={styles.actionBox}>
//               <View
//                 style={{
//                   flexDirection: "row",
//                   justifyContent: "space-around",
//                 }}>
//                 {emojis.map((e) => (
//                   <Text
//                     key={e}
//                     onPress={() => {
//                       addReaction(e);
//                       setShowActionModal(false);
//                     }}
//                     style={{fontSize: wp(5)}}>
//                     {e}
//                   </Text>
//                 ))}
//               </View>
//               <View
//                 style={{
//                   height: 1,
//                   backgroundColor: "#eee",
//                   marginVertical: wp(2),
//                 }}
//               />
//               {selectedMsg?.status === "sent" && (
//                 <ActionBtn
//                   icon="create-outline"
//                   label="Edit"
//                   onPress={editMsg}
//                 />
//               )}
//               <ActionBtn
//                 icon="arrow-redo-outline"
//                 label="Reply"
//                 onPress={handlereply}
//               />
//               <ActionBtn icon="copy-outline" label="Copy" onPress={copyMsg} />
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// const ActionBtn = ({icon, label, onPress}) => (
//   <TouchableOpacity onPress={onPress} style={styles.actionRow}>
//     <Ionicons name={icon} size={20} color="#333" />
//     <Text style={styles.actionText}>{label}</Text>
//   </TouchableOpacity>
// );

// export default ChatConvoScreen;

// const styles = StyleSheet.create({
//   bubbleContainer: {marginTop: wp(4), alignItems: "center"},
//   bubble: {width: "50%", padding: wp(3), borderRadius: wp(3)},
//   sentBubble: {
//     backgroundColor: COLORS.primary,
//     alignSelf: "flex-end",
//     borderTopRightRadius: 2,
//   },
//   receivedBubble: {
//     backgroundColor: "#fff",
//     alignSelf: "flex-start",
//     borderTopLeftRadius: 2,
//   },
//   msgText: {fontSize: wp(3.5), color: "#ccc"},
//   chatBackground: {flex: 1},
//   replyBarSubText: {
//     fontSize: wp(3),
//     color: "#666",
//     marginTop: 2,
//     fontWeight: "500",
//   },
//   chatBgImage: {
//     opacity: 0.09,
//   },
//   container: {flex: 1, backgroundColor: COLORS.primary + "12"},
//   header: {
//     height: hp(8),
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: wp(4),
//     borderBottomWidth: 0.5,
//     borderColor: COLORS.primary + "22",
//   },
//   avatar: {
//     width: wp(10),
//     height: wp(10),
//     borderRadius: wp(5),
//     marginHorizontal: wp(2),
//   },
//   name: {fontSize: wp(3.8), fontWeight: "600"},
//   lastSeen: {fontSize: wp(2.8), color: "#777"},
//   selectionHeader: {
//     height: hp(8),
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingHorizontal: wp(3),
//     backgroundColor: "#fff",
//   },

//   inputContainer: {
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderColor: "#eee",
//   },
//   replyBar: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: wp(2),
//     paddingVertical: wp(4),
//     backgroundColor: "#f1f1f1",
//   },
//   replyBarLine: {
//     width: 4,
//     height: "100%",
//     backgroundColor: COLORS.primary,
//     marginRight: wp(2),
//     borderRadius: 2,
//   },
//   replyBarText: {fontSize: wp(3.2), color: "#111"},
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.75)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   actionBox: {
//     width: wp(60),
//     marginTop: wp(3),
//     backgroundColor: "#fff",
//     borderRadius: wp(4),
//     paddingVertical: wp(2),
//     elevation: 10,
//   },
//   actionRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: wp(3),
//     borderBottomWidth: 0.5,
//     borderColor: "#eee",
//   },
//   actionText: {
//     marginLeft: wp(3),
//     fontSize: wp(3.5),
//     color: "#333",
//   },
// });






import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import * as FileSystem from "expo-file-system/legacy";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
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
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import { BASE_URL, fetchData } from "./api/Api";
import ChatInputBar from "./ChatInput";
import ChatMessageItem from "./ChatMessageItem";
import DeleteMessagesButton from "./DeleteButton";


      const formatLastSeen = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return `last seen ${value}`;   // server sent plain text

  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startToday - startDay) / 86400000);

  if (diffDays === 0) return `last seen today at ${time}`;
  if (diffDays === 1) return `last seen yesterday at ${time}`;
  return `last seen ${d.toLocaleDateString("en-GB")} at ${time}`;
};

const LIMIT = 50;
const SearchBar = ({ onChange, onClose, onPrev, onNext, matchCount, matchIndex, hasQuery }) => {
  const [value, setValue] = useState("");
  const timerRef = useRef(null);

  const handleChange = (t) => {
    setValue(t);                                     // only this small component re-renders
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onChange(t), 300);
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <View style={styles.searchBar}>
      <Ionicons name="search" size={wp(5)} color="#777" />
      <TextInput
        autoFocus
        value={value}
        onChangeText={handleChange}
        placeholder="Search messages"
        style={styles.searchInput}
      />
      {hasQuery && (
        <Text style={styles.searchCount}>
          {matchCount ? `${matchIndex + 1}/${matchCount}` : "0/0"}
        </Text>
      )}
      <TouchableOpacity onPress={onPrev} disabled={!matchCount} style={styles.searchArrow}>
        <Ionicons name="chevron-up" size={wp(5.5)} color={matchCount ? "#555" : "#ccc"} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onNext} disabled={!matchCount} style={styles.searchArrow}>
        <Ionicons name="chevron-down" size={wp(5.5)} color={matchCount ? "#555" : "#ccc"} />
      </TouchableOpacity>
      <Ionicons name="close" size={wp(5.5)} color="#555" onPress={onClose} />
    </View>
  );
};
const ChatConvoScreen = ({route}) => {
  const {item} = route?.params || {};

  const navigation = useNavigation();
  const { showToast } = useToast();
  const flatListRef = useRef();
  const swipeRefs = useRef(new Map());
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [showPinnedMessagesModal, setShowPinnedMessagesModal] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  // const [onlinestatus, setOnlinestatus] = useState(item?.lastSeen);
  const otherUserId = item?.memberData?._id;
  const [copiedImageUrl, setCopiedImageUrl] = useState(null); // copied, waiting for paste
const [pastedImage, setPastedImage] = useState(null);       // pasted, ready to send
const [isOnline, setIsOnline] = useState(!!item?.online);
const [lastSeenValue, setLastSeenValue] = useState(
  item?.lastSeen || item?.memberData?.lastSeen || "",
);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  const chatAvatar = item?.avatar;                     
const myAvatar =
  profileDetails?.avatar || profileDetails?.profileImage || profileDetails?.image || null;
  const socketRef = useRef(null);
const [highlightedId, setHighlightedId] = useState(null);   // 1. state
  // pagination for loading older messages (inverted list -> onEndReached = older msgs)
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showDeleteChatModal, setShowDeleteChatModal] = useState(false);
const [deletingChat, setDeletingChat] = useState(false);
const [showScrollDown, setShowScrollDown] = useState(false);
const [newMsgCount, setNewMsgCount] = useState(0);
const isScrolledUpRef = useRef(false);

const DELETE_CHAT_API = "chat-delete-conversation"; 

const confirmDeleteChat = async () => {
  if (!DELETE_CHAT_API) {
    console.log("Delete chat API not set yet");
    setShowDeleteChatModal(false);
    return;
  }
  try {
    setDeletingChat(true);
    const response = await fetchData(DELETE_CHAT_API, "POST", {
      companyId: profileDetails?.companyId,
      userId: profileDetails?.id,
      conversationId: item?.conversationId,
    });
    console.log("delete chat response", JSON.stringify(response, null, 2));
//    if (response?.success) {
//   setMessages([]);
//   setShowDeleteChatModal(false);
//   navigation.goBack();   // return to the chat list
// }
if (response?.success) {
  const raw = await AsyncStorage.getItem("hiddenChats");
  const hidden = raw ? JSON.parse(raw) : {};
  hidden[item?.conversationId] = item?.lastMessageId || true;
await AsyncStorage.setItem("hiddenChats", JSON.stringify(hidden));

const rawC = await AsyncStorage.getItem("chatClearedAt");
const cleared = rawC ? JSON.parse(rawC) : {};
const newest = messages[0]?.timestamp;
if (newest) {
  cleared[item?.conversationId] = new Date(newest).getTime();
  await AsyncStorage.setItem("chatClearedAt", JSON.stringify(cleared));
}

  setMessages([]);
  setShowDeleteChatModal(false);
  navigation.goBack();
}
  } catch (e) {
    console.log("Delete chat error", e);
  } finally {
    setDeletingChat(false);
  }
};

  useFocusEffect(
    useCallback(() => {
      console.log("🔄 Screen focused - initializing socket...");

      const socket = io("https://amigoways.org", {
        path: "/socket.io",
        transports: ["polling", "websocket"],
        reconnection: true,
        reconnectionAttempts: 5,
        timeout: 10000,
      });

      socketRef.current = socket;
 socket.onAny((event, ...args) => {
  console.log("SOCKET EVENT:", event, JSON.stringify(args));
  const name = String(event).toLowerCase();
  if (name.includes("read") || name.includes("seen")) {
    getMessagesList(1, false);
  }
});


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

      // socket.on("user_online", () => {
      //   console.log("🟢 User Online");
      //   setOnlinestatus("Online");
      // });
      socket.on("user_online", (data) => {
  const uid = data?.userId ?? data?.id ?? data?._id;
  if (uid && otherUserId && String(uid) !== String(otherUserId)) return; // another user
  setIsOnline(true);
});

socket.on("user_offline", (data) => {
  console.log("⚫ User Offline:", data);
  const uid = data?.userId ?? data?.id ?? data?._id;
  if (uid && otherUserId && String(uid) !== String(otherUserId)) return;
  setIsOnline(false);
  setLastSeenValue(data?.lastSeen || new Date().toISOString());
});

      // socket.on("user_offline", (data) => {
      //   console.log("⚫ User Offline:", data);
      //   setOnlinestatus(data?.lastSeen || "Offline");
      // });

      // 📩 RECEIVE MESSAGE — prepend since list is inverted (index 0 = bottom)
//       socket.on("receive_message", (data) => {
//         console.log("📩 Message received:", data);
//    setMessages((prev) => {
//           const exists = prev.some((m) => m.id === formatted.id); 
//           if (exists) return prev;
//           return [formatted, ...prev]; // prepend, no scrollToEnd needed
//         });
//         if (formatted.sender === "them" && isScrolledUpRef.current) {
//   setNewMsgCount((c) => c + 1);
// }

//         const formatted = {
//           id: data._id || data.id,
//           text: data.text || "",
//           sender: data.senderId === profileDetails?.id ? "me" : "them",
//           senderName: data.senderName || "User",
//           time: new Date(data.timestamp || Date.now()).toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           attachment: data.attachment,
//           status: data.status,
//           forwardedFrom: data?.forwardedFrom,
//           replyTo: data?.replyTo,
//           pinnedBy: Array.isArray(data?.pinnedBy)
//             ? data.pinnedBy
//             : data?.pinnedBy
//               ? [data.pinnedBy]
//               : [],
//           deleted: (data?.deletedFor?.length || 0) > 0 || !!data?.deletedForAll,
//          deletedForAll: !!data?.deletedForAll,
//           edited: !!data?.edited,
//           editedAt: data?.editedAt,
//         };

       
      // });
      
            socket.on("receive_message", (data) => {
        if (!data) return;
        console.log("📩 Message received:", data);

        const formatted = {
          id: data?._id || data?.id,
          text: data.text || "",
          sender: data.senderId === profileDetails?.id ? "me" : "them",
          senderName: data.senderName || "User",
          time: new Date(data.timestamp || Date.now()).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          attachment: data.attachment,
          status: data.status,
          forwardedFrom: data?.forwardedFrom,
          replyTo: data?.replyTo,
          pinnedBy: Array.isArray(data?.pinnedBy)
            ? data.pinnedBy
            : data?.pinnedBy
              ? [data.pinnedBy]
              : [],
          deleted: (data?.deletedFor?.length || 0) > 0 || !!data?.deletedForAll,
          deletedForAll: !!data?.deletedForAll,
          edited: !!data?.edited,
          editedAt: data?.editedAt,
        };
if (formatted.sender === "me") return;
        // badge count for the scroll-down button
        if (formatted.sender === "them" && isScrolledUpRef.current) {
          setNewMsgCount((c) => c + 1);
        }

        setMessages((prev) => {
          const exists = prev.some((m) => m.id === formatted.id);
          if (exists) return prev;
          return [formatted, ...prev];
        });
        if (formatted.sender === "them") {
  getMessagesList(1, false);
}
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
  (async () => {
    try {
      const cached = await AsyncStorage.getItem(`chatCache_${item?.conversationId}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.length > 0) {
          setMessages(parsed);          // old chat shows instantly
          setInitialLoading(false);
        }
      }
    } catch (e) {}
    getMessagesList(1, false);          // then refresh from the server
  })();
}, []);

useEffect(() => {
  markAsRead();
}, []);

  useFocusEffect(
  useCallback(() => {
    const timer = setInterval(() => {
      if (!searchMode) getMessagesList(1, false);
    }, 5000);
    return () => clearInterval(timer);
  }, [profileDetails?.id, item?.conversationId, searchMode]),
);
  const emojis = ["❤️", "😂", "😮", "😢"];
 

  // pageNum/append let this double as both initial load and "load older" pagination
  // const getMessagesList = async (pageNum = 1, append = false) => {
  //   try {
  //     const response = await fetchData("chat-messages", "POST", {
  //       companyId: profileDetails?.companyId,
  //       userId: profileDetails?.id,
  //       limit: LIMIT,
  //       page: pageNum,
  //       search: "",
  //       conversationId: item?.conversationId,
  //     });

  //     // console.log(response,"test1-------");
      
  //     if (response?.success) {
  //       const formattedMessages = response.messages.map((msg) => ({
  //         id: msg._id,
  //         text: msg.text || "",
  //         reaction: msg.reactions || "",
  //         sender: msg.senderId == profileDetails?.id ? "me" : "them",
  //         senderName: msg.senderName,
  //         time: new Date(msg.timestamp).toLocaleTimeString([], {
  //           hour: "2-digit",
  //           minute: "2-digit",
  //         }),
  //         starred: false,
  //         replyTo: msg?.replyTo,
  //         attachment: msg.attachment,
  //         status: msg.senderId === profileDetails?.id ? "sent" : "them",
  //         readBy: msg.readBy || [],
  //         pinnedBy: Array.isArray(msg?.pinnedBy)
  //           ? msg.pinnedBy
  //           : msg?.pinnedBy
  //             ? [msg.pinnedBy]
  //             : [],
  //         deleted: (msg?.deletedFor?.length || 0) > 0 || !!msg?.deletedForAll,
  //         edited: !!msg?.edited,
  //         editedAt: msg?.editedAt,
  //         forwardedFrom: msg?.forwardedFrom,
  //       }));

  //       // NOTE: if your backend already returns newest-first (sort: timestamp -1),
  //       // remove the .reverse() below. If it returns oldest-first, keep it —
  //       // inverted FlatList needs data ordered newest-first (index 0 = bottom).
  //       const ordered = formattedMessages.reverse();

  //       setHasMore(formattedMessages.length === LIMIT);
  //       setMessages((prev) => (append ? [...prev, ...ordered] : ordered));
  //     }
  //   } catch (err) {}
  // };


  // const getMessagesList = async (pageNum = 1, append = false) => {
  // try {
  //   const response = await fetchData("chat-messages", "POST", {
  //     companyId: profileDetails?.companyId,
  //     userId: profileDetails?.id,
  //     limit: LIMIT,
  //     page: pageNum,
  //     search: "",
  //     conversationId: item?.conversationId,
  //   });
  const getMessagesList = async (pageNum = 1, append = false, searchValue = "") => {
  try {
    const response = await fetchData("chat-messages", "POST", {
      companyId: profileDetails?.companyId,
      userId: profileDetails?.id,
      limit: LIMIT,
      page: pageNum,
      search: searchValue,          // was: search: ""
      conversationId: item?.conversationId,
    });
    // everything below stays the same
console.log(
  "CHAT MESSAGE API RESPONSE:",
  JSON.stringify(response, null, 2)
);
    if (response?.success) {
          const allMessages = response.messages || [];
          console.log(
  "RAW SERVER readBy:",
  JSON.stringify(response.success,null,2)
);

      // messages older than the "delete chat" time are hidden
      const clearedRaw = await AsyncStorage.getItem("chatClearedAt");
      const clearedAt = clearedRaw
        ? JSON.parse(clearedRaw)[item?.conversationId]
        : null;

      // const visibleMessages = allMessages.filter((msg) => {
      //   if (clearedAt && new Date(msg.timestamp).getTime() <= clearedAt) {
      //     return false;
      //   }
      //   const deletedForMe =
      //     Array.isArray(msg?.deletedFor) &&
      //     msg.deletedFor.some(
      //       (d) => String(d?._id || d?.userId || d) === String(profileDetails?.id)
      //     );
      //   return !deletedForMe || !!msg?.deletedForAll;
      // });
 
      // const formattedMessages = visibleMessages.map((msg) => ({
      //   id: msg._id,
      //   text: msg.text || "",
      //   timestamp: msg.timestamp,
      //   reaction: msg.reactions || {},
      //   sender: msg.senderId == profileDetails?.id ? "me" : "them",
      //   senderName: msg.senderName,
      //   time: new Date(msg.timestamp).toLocaleTimeString([], {
      //     hour: "2-digit",
      //     minute: "2-digit",
      //   }),
      //   starred: false,
      //   replyTo: msg?.replyTo,
      //   attachment: msg.attachment,
      //   status: msg.senderId === profileDetails?.id ? "sent" : "them",
      //   readBy: msg.readBy || [],
      //   pinnedBy: Array.isArray(msg?.pinnedBy)
      //     ? msg.pinnedBy
      //     : msg?.pinnedBy
      //       ? [msg.pinnedBy]
      //       : [],
      //   deleted: (msg?.deletedFor?.length || 0) > 0 || !!msg?.deletedForAll,
      //   edited: !!msg?.edited,
      //   editedAt: msg?.editedAt,
      //   forwardedFrom: msg?.forwardedFrom,
      // }));
      // only hide what was cleared with "Delete chat"
      const visibleMessages = allMessages.filter((msg) => {
        if (clearedAt && new Date(msg.timestamp).getTime() <= clearedAt) {
          return false;
        }
        return true;   // keep messages deleted for me, shown as a placeholder
      });

      const formattedMessages = visibleMessages.map((msg) => {
        const deletedForMe =
          Array.isArray(msg?.deletedFor) &&
          msg.deletedFor.some(
            (d) => String(d?._id || d?.userId || d) === String(profileDetails?.id),
          );
        const deletedForAll = !!msg?.deletedForAll;
        const isDeleted = deletedForMe || deletedForAll;
        const isMine = msg.senderId == profileDetails?.id;

        let text = msg.text || "";
        if (deletedForAll) {
          text =
            msg.text ||
            (isMine
              ? "You deleted this message"
              : `This message was deleted by ${msg.senderName || "sender"}`);
        } else if (deletedForMe) {
          text = "You deleted this message for you";
        }

        return {
          id: msg._id,
          text,
          timestamp: msg.timestamp,
          reaction: isDeleted ? {} : msg.reactions || {},
          sender: isMine ? "me" : "them",
          senderName: msg.senderName,
          time: new Date(msg.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          starred: false,
          replyTo: isDeleted ? null : msg?.replyTo,
          attachment: isDeleted ? null : msg.attachment,
          status: isMine ? "sent" : "them",
          readBy: msg.readBy || [],
          pinnedBy: isDeleted
            ? []
            : Array.isArray(msg?.pinnedBy)
              ? msg.pinnedBy
              : msg?.pinnedBy
                ? [msg.pinnedBy]
                : [],
          deleted: isDeleted,
          deletedForAll,
          deletedForMe,
          edited: !!msg?.edited,
          editedAt: msg?.editedAt,
          forwardedFrom: msg?.forwardedFrom,
        };
      });

      console.log(
  "READBY CHECK:",
  JSON.stringify(
    formattedMessages
      .filter((m) => m.sender === "me")
      .slice(-3)
      .map((m) => ({ text: m.text, readBy: m.readBy }))
  )
);

const hasUnreadFromThem = formattedMessages.some(
  (m) =>
    m.sender === "them" &&
    !(m.readBy || []).some((r) => {
      const id = typeof r === "object" ? (r?.userId ?? r?._id ?? r?.id) : r;
      return String(id) === String(profileDetails?.id);
    }),
);
if (hasUnreadFromThem) markAsRead();
      const ordered = formattedMessages.reverse();
      if (!append && !searchValue) {
  AsyncStorage.setItem(
    `chatCache_${item?.conversationId}`,
    JSON.stringify(ordered.slice(0, 50)),
  ).catch(() => {});
}

      setHasMore(allMessages.length === LIMIT);
      // setMessages((prev) => (append ? [...prev, ...ordered] : ordered));
      setMessages((prev) => {
  if (append) return [...prev, ...ordered];

  const prevMap = new Map(prev.map((m) => [m.id, m]));
  const merged = ordered.map((m) => {
    const old = prevMap.get(m.id);
    return old && JSON.stringify(old) === JSON.stringify(m) ? old : m;
  });

  const same =
    merged.length === prev.length && merged.every((m, i) => m === prev[i]);
  return same ? prev : merged;
});
    }
  } catch (err) {
    console.log("Get messages error", err);
  }
  finally {
    setInitialLoading(false);
  }
};
  const loadOlderMessages = () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
   getMessagesList(nextPage, true, "").finally(() => {
      setPage(nextPage);
      setLoadingMore(false);
    });
  };

  const isSent = selectedMsg?.senderId === profileDetails?.id;
  const [messages, setMessages] = useState([]);
  const [searchMode, setSearchMode] = useState(false);
  const [searchText, setSearchText] = useState("");  
const [matchIndex, setMatchIndex] = useState(0);
const searchQuery = searchText.trim().toLowerCase();

// messages are newest-first, so index 0 = newest match
const matchIds = useMemo(() => {
  if (!searchMode || !searchQuery) return [];
  return messages
    .filter((m) => m && !m.deleted && (m.text || "").toLowerCase().includes(searchQuery))
    .map((m) => m.id);
}, [messages, searchQuery, searchMode]);

const currentMatchId = matchIds[matchIndex] ?? null;

const goPrevMatch = () => setMatchIndex((i) => Math.min(i + 1, matchIds.length - 1)); // older
const goNextMatch = () => setMatchIndex((i) => Math.max(i - 1, 0));                   // newer
  const [inputText, setInputText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [activeReactionMsg, setActiveReactionMsg] = useState(null);
  const messageInputRef = useRef(null);
  const pinnedMessages = messages.filter((m) => (m.pinnedBy?.length || 0) > 0);
  const pinnedMessage = pinnedMessages[0] || null;


//   const closeSearch = () => {
//   setSearchMode(false);
//   setSearchText("");
// };

const handleSearchChange = useCallback((t) => {
  setSearchText(t);
  setMatchIndex(0);
}, []);

const closeSearch = () => {
  setSearchMode(false);
  setSearchText("");
  setPage(1);
  getMessagesList(1, false, "");
};

const displayMessages = searchText.trim()
  ? messages.filter((m) =>
      (m.text || "").toLowerCase().includes(searchText.trim().toLowerCase())
    )
  : messages;
// useEffect(() => {
//   if (!searchMode) return;
//   const timer = setTimeout(() => {
//     setPage(1);
//     getMessagesList(1, false, searchText.trim());
//   }, 400); // wait 0.4s after the user stops typing
//   return () => clearTimeout(timer);
// }, [searchText]);

useEffect(() => {
  if (!currentMatchId) return;
  const idx = messages.findIndex((m) => m.id === currentMatchId);
  if (idx >= 0) {
    flatListRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.5 });
  }
}, [matchIndex, searchQuery]);



  const toggleSelectMessage = (msg) => {
    if (!msg?.id) return;
    // if (isDeletedMsg(msg)) return;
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

// const handleDeleteSelected = () => {
//   if (!selectedMsg) return;

//   const msgId = selectedMsg.id;
//   const isMine = selectedMsg.sender === "me";

//   const deleteMessage = async (deleteType) => {
//     try {
//       const payload = {
//         userId: profileDetails?.id,
//         companyId: profileDetails?.companyId,
//         messageIds: [msgId],       // only this message
//         deleteFor: deleteType,     // "me" or "all"
//       };
//       const res = await fetchData("chat-delete-messages", "POST", payload);
//       console.log("delete msg response", JSON.stringify(res, null, 2));

//       if (res?.success) {
//        if (deleteType === "me") {
//   // keep it in the list as a placeholder, like the website
//   setMessages((prev) =>
//     prev.map((m) =>
//       m.id === msgId
//         ? {
//             ...m,
//             deleted: true,
//             deletedForMe: true,
//             text: "You deleted this message for you",
//             attachment: null,
//             replyTo: null,
//             reaction: {},
//             pinnedBy: [],
//           }
//         : m,
//     ),
//   );
// } else {
//           // "all": reload so the "message deleted" state comes from the server
//           setPage(1);
//           await getMessagesList(1, false);
//         }
//       } else {
//         Alert.alert("Error", res?.message || "Delete failed");
//       }
//     } catch (e) {
//       console.log("delete msg error", e);
//       Alert.alert("Error", "Something went wrong");
//     } finally {
//       setShowActionModal(false);
//       setSelectedMsg(null);
//     }
//   };

//   const buttons = [
//     { text: "Cancel", style: "cancel" },
//     { text: "Delete for me", onPress: () => deleteMessage("me") },
//   ];
//   if (isMine) {
//     buttons.push({
//       text: "Delete for everyone",
//       style: "destructive",
//       onPress: () => deleteMessage("all"),
//     });
//   }

//   Alert.alert("Delete message?", "Choose how you want to delete this message.", buttons);
// };
 
const handleDeleteSelected = () => {
  if (!selectedMsg) return;

  const msgId = selectedMsg.id;
  const isMine = selectedMsg.sender === "me";

  const deleteMessage = async (deleteType) => {
    try {
      const payload = {
        userId: profileDetails?.id,
        companyId: profileDetails?.companyId,
        messageIds: [msgId],
        deleteFor: deleteType,
      };

      const res = await fetchData(
        "chat-delete-messages",
        "POST",
        payload
      );

      console.log(
        "DELETE MESSAGE RESPONSE:",
        JSON.stringify(res, null, 2)
      );

      if (res?.success) {
        // Update the existing message instead of removing it.
        const placeholder =
          deleteType === "me"
            ? "You deleted this message for you"
            : "You deleted this message";

        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? {
                  ...m,
                  deleted: true,
                  deletedForMe: deleteType === "me",
                  deletedForEveryone: deleteType === "all",
                  deletedByMe: true,
                  deletedText: placeholder,
                  text: placeholder,
                  attachment: null,
                  replyTo: null,
                  reaction: {},
                  pinnedBy: [],
                }
              : m
          )
        );

        // Refresh from server to get the latest message state.
        if (deleteType === "all") {
          setPage(1);
          await getMessagesList(1, false);
        }
      } else {
        Alert.alert(
          "Error",
          res?.message || "Delete failed"
        );
      }
    } catch (error) {
      console.log("DELETE MESSAGE ERROR:", error);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setShowActionModal(false);
      setSelectedMsg(null);
    }
  };

  const buttons = [
    {
      text: "Cancel",
      style: "cancel",
    },
    {
      text: "Delete for me",
      onPress: () => deleteMessage("me"),
    },
  ];

  if (isMine) {
    buttons.push({
      text: "Delete for everyone",
      style: "destructive",
      onPress: () => deleteMessage("all"),
    });
  }

  Alert.alert(
    "Delete message?",
    "Choose how you want to delete this message.",
    buttons
  );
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
const scrollToBottom = (animated = true) => {
  flatListRef.current?.scrollToOffset({ offset: 0, animated });
  isScrolledUpRef.current = false;
  setShowScrollDown(false);
  setNewMsgCount(0);
};
  // const sendMessage = async (data = {}) => {
  //   const text = (data.text ?? inputText).trim();
  //   if (!text && !data.uri) return;
  //   setInputText("");
  //   const tempId = Date.now().toString();
  //   try {
  //     const formData = new FormData();
  //     formData.append("companyId", profileDetails?.companyId);
  //     formData.append("userId", profileDetails?.id);
  //     formData.append("conversationId", item?.conversationId);
  //     formData.append("text", text);
  //     if (replyTo) {
  //       formData.append("replyTo", JSON.stringify(replyTo));
  //     }
  //     if (data.uri) {
  //       let fileName = data.uri.split("/").pop();
  //       let mimeType = "application/octet-stream";
  //       switch (data.type) {
  //         case "image":
  //           mimeType = "image/jpeg";
  //           break;

  //         case "video":
  //           mimeType = "video/mp4";
  //           break;

  //         case "audio":
  //           mimeType = "audio/m4a";
  //           break;

  //         case "file":
  //           mimeType = "application/octet-stream";
  //           break;
  //       }
  //       formData.append("file", {
  //         uri: data.uri,
  //         name: fileName,
  //         type: mimeType,
  //       });
  //     }
  //     const response = await fetch(`${BASE_URL}chat-send-message`, {
  //       method: "POST",
  //       headers: {
  //         Accept: "application/json",
  //       },
  //       body: formData,
  //     });

  //     const result = await response.json();
  //     if (result.success) {
        
  //        console.log("Uploaded", result);
  //       setPage(1);
  //       await getMessagesList(1, false);
  //     } else {
  //       console.log("Upload failed", result);
  //     }
  //   } catch (e) {
  //     console.log("Send Error", e);
  //   } finally {
  //     setReplyTo(null);
  //     setSelectedMsg(null);
  //   }
  // };


const sendMessage = async (data = {}) => {
  setInputText("");
scrollToBottom(false);
if (!data.uri) {
  setMessages((prev) => [
    {
      id: `tmp_${Date.now()}`,
      text,
      timestamp: new Date().toISOString(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      sender: "me",
      senderName: "",
      reaction: {},
      readBy: [],
      pinnedBy: [],
      status: "sent",
      deleted: false,
    },
    ...prev,
  ]);
}
  const text = (data.text ?? inputText).trim();
  if (!text && !data.uri) return;
  setInputText("");
  scrollToBottom(false);
  try {
    const formData = new FormData();
    formData.append("companyId", profileDetails?.companyId);
    formData.append("userId", profileDetails?.id);
    formData.append("conversationId", item?.conversationId);
    formData.append("text", text);
    if (replyTo) formData.append("replyTo", JSON.stringify(replyTo));
    if (data.uri) {
      const fileName = data.uri.split("/").pop();
      let mimeType = "application/octet-stream";
      if (data.type === "image") mimeType = "image/jpeg";
      else if (data.type === "video") mimeType = "video/mp4";
      else if (data.type === "audio") mimeType = "audio/m4a";
      formData.append("file", { uri: data.uri, name: fileName, type: mimeType });
    }

    const response = await fetch(`${BASE_URL}chat-send-message`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    });

    const result = await response.json();
    if (result.success) {
      setPage(1);
      await getMessagesList(1, false);
     
   } else {
  console.log("Upload failed", result);
  setMessages((prev) => prev.filter((m) => !String(m.id).startsWith("tmp_")));
}
  } catch (e) {
    console.log("Send Error", e);
  } finally {
    setReplyTo(null);
    setSelectedMsg(null);
  }
};

//   const sendPastedImage = async () => {
//   if (!pastedImage) return;
//   try {
//     // the copied image is a web URL, so save it to the phone first
//     const res = await FileSystem.downloadAsync(
//       pastedImage.uri,
//       FileSystem.cacheDirectory + `paste_${Date.now()}.jpg`,
//     );
//     const caption = inputText;          // whatever is typed becomes the caption
//     setPastedImage(null);
//     await sendMessage({ uri: res.uri, type: "image", text: caption });
//   } catch (e) {
//     console.log("Paste image error", e);
//     showToast("Could not paste image", "error");
//   }
// };

const sendPastedImage = async () => {
  if (!pastedImage?.uri) return;

  try {
    const fileUri =
      FileSystem.cacheDirectory + `paste_${Date.now()}.jpg`;

    const downloaded = await FileSystem.downloadAsync(
      pastedImage.uri,
      fileUri
    );

    const caption = inputText;

    setPastedImage(null);
    setCopiedImageUrl(null);

    await sendMessage({
      uri: downloaded.uri,
      type: "image",
      text: caption,
    });
  } catch (error) {
    console.log("Paste image error:", error);
    Alert.alert("Error", "Could not paste image");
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

//   const scrollToReplyMessage = (replyMessageId) => {
//   const index = messages.findIndex((msg) => msg.id === replyMessageId);

//   // original message was deleted (or is no longer in the list)
//   if (index === -1 || messages[index]?.deleted) {
//     showToast("Original message not found", "error");
//     return;
//   }

//   flatListRef.current?.scrollToIndex({
//     index,
//     animated: true,
//     viewPosition: 0.5,
//   });
// };
const scrollToReplyMessage = (reply) => {
  let r = reply;
  if (typeof r === "string" && r.trim().startsWith("{")) {
    try { r = JSON.parse(r); } catch (e) {}
  }
  const targetId = typeof r === "object" ? (r?.id ?? r?._id ?? r?.messageId) : r;
  console.log("reply tap:", JSON.stringify(r), "targetId:", targetId);

  // 1) match by id
  let index = messages.findIndex((m) => String(m.id) === String(targetId));

  // 2) fallback: match by text (+ time if available)
  if (index === -1 && typeof r === "object" && r?.text) {
    index = messages.findIndex((m) => m.text === r.text && (!r.time || m.time === r.time));
    if (index === -1) index = messages.findIndex((m) => m.text === r.text);
  }

  if (index === -1 || messages[index]?.deleted) {
    showToast("Original message not found", "error");
    return;
  }

  flatListRef.current?.scrollToIndex({
    index,
    animated: true,
    viewPosition: 0.5,
  });

  const foundId = messages[index].id;
  setHighlightedId(foundId);
  setTimeout(() => setHighlightedId(null), 1500);
};
  const deleteMsg = () => {
    if (!selectedMsg?.id) return;
    setMessages((prev) => prev.filter((m) => m.id !== selectedMsg.id));
    setShowActionModal(false);
    setSelectedMsg(null);
  };

  // const copyMsg = () => {
  //   if (!selectedMsg?.text) return;
  //   Clipboard.setString(selectedMsg.text);
  //   setShowActionModal(false);
  //   setSelectedMsg(null);
  // };
  const findLink = (value) => {
  if (typeof value === "string") {
    return value.startsWith("http") || value.startsWith("/") ? value : null;
  }
  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) {
      const found = findLink(value[key]);
      if (found) return found;
    }
  }
  return null;
};


const copyMsg = () => {
  if (!selectedMsg) return;

  if (selectedMsg.text) {
    Clipboard.setString(selectedMsg.text);
    Alert.alert("Copied", "Text copied");
  } else if (selectedMsg.attachment?.type === "image") {
    const imagePath = selectedMsg.attachment.url;

    if (!imagePath) {
      Alert.alert("Error", "Image URL not found");
      return;
    }

   const fullLink = imagePath.startsWith("http")
  ? imagePath
  : `https://billing.aingoldwallet.ae/${imagePath.replace(/^\/+/, "")}`;

    console.log("COPIED IMAGE URL:", fullLink);

    setCopiedImageUrl(fullLink);
    setPastedImage(null);

    Alert.alert("Copied", "Image ready to paste");
  }

  setShowActionModal(false);
  setSelectedMsg(null);
};


  const cancelEditMessage = () => {
    setEditingMessage(null);
    setInputText("");
    setSelectedMsg(null);
  };

  const updateMessage = async (text) => {
    if (!editingMessage?.id) return;
    const trimmedText = (text || "").trim();
    if (!trimmedText) return;

    try {
      const response = await fetchData("chat-edit-message", "POST", {
        companyId: profileDetails?.companyId,
        userId: profileDetails?.id,
        authToken: profileDetails?.authToken,
        usertype: profileDetails?.usertype,
        adminId: profileDetails?.adminId || "",
        employeeId: profileDetails?.employeeId || "",
        messageId: editingMessage.id,
        text: trimmedText,
      });

      if (response?.success) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === editingMessage.id
              ? {
                  ...msg,
                  text: trimmedText,
                  edited: true,
                  editedAt: new Date().toISOString(),
                }
              : msg,
          ),
        );
      }
    } catch (err) {
      console.log("Edit Error", err);
    } finally {
      cancelEditMessage();
    }
  };

  const editMsg = () => {
    if (!selectedMsg?.id) return;
    setEditingMessage(selectedMsg);
    setInputText(selectedMsg.text || "");
    setShowActionModal(false);
    setSelectedMsg(null);

    setTimeout(() => {
      messageInputRef.current?.focus();
    }, 100);
  };

  // const togglePinMessage = async (msg = selectedMsg) => {
  //   if (!msg?.id) return;

  //   const pinValue = !((msg.pinnedBy?.length || 0) > 0);

  //   try {
  //     const response = await fetchData("chat-pin-message", "POST", {
  //       companyId: profileDetails?.companyId,
  //       userId: profileDetails?.id,
  //       authToken: profileDetails?.authToken,
  //       usertype: profileDetails?.usertype,
  //       adminId: profileDetails?.adminId || "",
  //       employeeId: profileDetails?.employeeId || "",
  //       messageId: msg.id,
  //       pin: pinValue,
  //     });

  //     if (response?.success) {
  //       setMessages((prev) =>
  //         prev.map((m) => {
  //           if (m.id === msg.id) {
  //             return {...m, pinnedBy: pinValue ? [profileDetails?.id] : []};
  //           }
  //           return {...m, pinnedBy: []};
  //         }),
  //       );
  //       await onRefresh();
  //     }
  //   } catch (error) {
  //     console.log("Pin Error", error);
  //   } finally {
  //     setShowActionModal(false);
  //     setSelectedMsg(null);
  //   }
  // };
const togglePinMessage = async (msg = selectedMsg, forceUnpin = false) => {
  if (!msg?.id) {
    console.log("Message ID missing:", msg);
    return;
  }

  // Explicitly unpin when clicking from pinned messages modal
  const isPinned = (msg.pinnedBy?.length || 0) > 0;

  const pinValue = forceUnpin ? false : !isPinned;

  console.log("PIN / UNPIN:", {
    messageId: msg.id,
    attachment: msg.attachment,
    pinnedBy: msg.pinnedBy,
    pinValue,
  });

  try {
    const response = await fetchData("chat-pin-message", "POST", {
      companyId: profileDetails?.companyId,
      userId: profileDetails?.id,
      authToken: profileDetails?.authToken,
      usertype: profileDetails?.usertype,
      adminId: profileDetails?.adminId || "",
      employeeId: profileDetails?.employeeId || "",
      messageId: msg.id,
      pin: pinValue,
    });

    console.log("PIN API RESPONSE:", response);

    if (response?.success) {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id === msg.id) {
            return {
              ...m,
              pinnedBy: pinValue ? [profileDetails?.id] : [],
            };
          }

          // IMPORTANT: Preserve other messages' pin status
          return m;
        }),
      );

      await onRefresh();
    }
  } catch (error) {
    console.log("Pin Error:", error);
  } finally {
    setShowActionModal(false);
    setSelectedMsg(null);
  }
};
const getOriginalText = (reply) => {
  const id = reply?.id ?? reply?._id;
  const orig = messages.find((m) => String(m.id) === String(id));
  return orig && !orig.deleted ? orig.text : null;
};
const readApiRef = useRef(null);      // remembers the API that worked
const readFailedRef = useRef(false);  // stops retrying if none works

const markAsRead = async () => {
  if (readFailedRef.current) return;

  const body = {
    companyId: profileDetails?.companyId,
    userId: profileDetails?.id,
    conversationId: item?.conversationId,
  };

  // also tell the server through the socket (harmless if it ignores it)
  socketRef.current?.emit("mark_read", body);
  socketRef.current?.emit("messages_read", body);

  const apis = readApiRef.current
    ? [readApiRef.current]
    : [
        "chat-mark-read",
        "chat-read-messages",
        "chat-mark-as-read",
        "chat-messages-read",
        "chat-seen",
      ];

  for (const api of apis) {
    try {
      const res = await fetchData(api, "POST", body);
      console.log("MARK READ TRY:", api, JSON.stringify(res));
      if (res?.success) {
        readApiRef.current = api;
        return;
      }
    } catch (e) {
      console.log("MARK READ ERROR:", api, e?.message);
    }
  }
  if (!readApiRef.current) readFailedRef.current = true;
};
 const renderItem = useCallback(
  ({ item }) => (
    <ChatMessageItem
      item={item}
      selectionMode={selectionMode}
      isOnline={isOnline}
      selectedMessages={selectedMessages}
      toggleSelectMessage={toggleSelectMessage}
      setSelectedMsg={setSelectedMsg}
      setShowActionModal={setShowActionModal}
      setReplyTo={setReplyTo}
      swipeRefs={swipeRefs}
      messageInputRef={messageInputRef}
      PROFILE_ID={profileDetails?.id}
      scrollToReplyMessage={scrollToReplyMessage}
      highlightedId={highlightedId}
      searchQuery={searchMode ? searchQuery : ""}
      currentMatchId={currentMatchId}
      getOriginalText={getOriginalText}
      chatAvatar={chatAvatar}
myAvatar={myAvatar}
    />
  ),
 [selectionMode, isOnline, selectedMessages, highlightedId, searchMode, searchQuery, currentMatchId, messages, profileDetails?.id, chatAvatar, myAvatar],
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
            {/* Reply icon */}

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
            <TouchableOpacity
  style={{ marginHorizontal: wp(2) }}
  disabled={selectedMessages.length !== 1}
  onPress={() => {
    setReplyTo(selectedMessages[0]);
    clearSelection();
  }}
>
  <Ionicons
    name="arrow-undo-outline"
    size={wp(6)}
    color="#000"
  />
</TouchableOpacity>
          </View>
        ) 
        : (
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
                {/* <Text style={styles.lastSeen}>{onlinestatus || "Online"}</Text> */}
                <Text style={styles.lastSeen}>
  {isOnline ? "Online" : formatLastSeen(lastSeenValue)}
</Text>
              </View>
            </Pressable>
             <TouchableOpacity style={styles.headerIcon} onPress={() => setSearchMode(true)}>
      <Ionicons name="search-outline" size={wp(5.5)} color="#555" />
    </TouchableOpacity>
    {/* <TouchableOpacity style={styles.headerIcon} onPress={() => console.log("delete tapped")}> */}

    {/* <TouchableOpacity style={styles.headerIcon} onPress={() => setShowDeleteChatModal(true)}>
      <Ionicons name="trash-outline" size={wp(5.5)} color="#555" />
    </TouchableOpacity> */}
    <TouchableOpacity
      style={styles.headerIcon}
      onPress={() => navigation.navigate("ChatProfileScreen", {userData: item})}>
      <Ionicons name="information-circle-outline" size={wp(5.5)} color="#555" />
    </TouchableOpacity>
          </View>
        )}
      {/* {searchMode && (
  <View style={styles.searchBar}>
    <TextInput
      autoFocus
      value={searchText}
      onChangeText={setSearchText}
      placeholder="Search messages"
      style={styles.searchInput}
    />
    <Ionicons name="close" size={wp(5.5)} color="#555" onPress={closeSearch} />
  </View>
)} */}



{searchMode && (
  <SearchBar
    onChange={handleSearchChange}
    onClose={closeSearch}
    onPrev={goPrevMatch}
    onNext={goNextMatch}
    matchCount={matchIds.length}
    matchIndex={matchIndex}
    hasQuery={!!searchQuery}
  />
)}
        <ImageBackground
          source={require("../../assets/chatBg.jpg")}
          resizeMode="cover"
          style={styles.chatBackground}
          imageStyle={styles.chatBgImage}>
          <View style={{flex: 1, paddingBottom: hp(2)}}>
            {pinnedMessage ? (
              <TouchableOpacity
                onPress={() => setShowPinnedMessagesModal(true)}
                style={styles.pinnedBanner}>
                <Ionicons name="pin" size={wp(4.2)} color={COLORS.primary} />
                <View style={{flex: 1, marginLeft: wp(2)}}>
                  <Text style={styles.pinnedLabel}>Pinned message</Text>
                  <Text numberOfLines={1} style={styles.pinnedText}>
                    {pinnedMessage.text || pinnedMessage.attachment?.name || "Attachment"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={wp(4)} color="#666" />
              </TouchableOpacity>
            ) : null}
            <FlatList
              inverted
              extraData={`${highlightedId}|${searchQuery}|${currentMatchId}`}
              onScroll={(e) => {
                const up = e.nativeEvent.contentOffset.y > 300;
                isScrolledUpRef.current = up;
                setShowScrollDown(up);
                if (!up) setNewMsgCount(0);        // back at the bottom: clear the badge
              }}
              scrollEventThrottle={16}
              
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[COLORS.primary]}
                  tintColor={COLORS.primary}
                />
              }
              // ListEmptyComponent={
              //   <View >
              //     <Text
              //       style={{
              //         alignSelf: "center",
              //         padding: wp(2),
              //         backgroundColor: COLORS?.primary + "12",
              //         paddingHorizontal: wp(6),
              //         borderRadius: wp(2),
              //       }}>
              //       {searchText ? "No messages found" : "No chats"}
              //     </Text>
              //   </View>
              // }
             
 ListEmptyComponent={
  initialLoading ? null : (
    <View>
      <Text
        style={{
          alignSelf: "center",
          padding: wp(2),
          backgroundColor: COLORS?.primary + "12",
          paddingHorizontal: wp(6),
          borderRadius: wp(2),
        }}>
        {searchText ? "No messages found" : "No chats"}
      </Text>
    </View>
  )
}
 
              ref={flatListRef}
              data={messages}
              // data={displayMessages}
              renderItem={renderItem}
             keyExtractor={(item, index) => String(item?.id ?? index)}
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
          {showScrollDown && (
  <TouchableOpacity
    style={styles.scrollDownBtn}
    activeOpacity={0.8}
    onPress={() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      setNewMsgCount(0);
    }}>
    <Ionicons name="chevron-down" size={wp(6)} color={COLORS.primary} />
    {newMsgCount > 0 && (
      <View style={styles.scrollDownBadge}>
        <Text style={styles.scrollDownBadgeText}>
          {newMsgCount > 99 ? "99+" : newMsgCount}
        </Text>
      </View>
    )}
  </TouchableOpacity>
)}
          </View>
        </ImageBackground>
        {/* <View style={styles.inputContainer}>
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
            editingMessage={editingMessage}
            onCancelEdit={cancelEditMessage}
            onUpdateMessage={updateMessage}
          />
        </View> */}


        {searchMode ? null : selectionMode ? (
  <View style={styles.selectionBar}>
    <TouchableOpacity onPress={clearSelection}>
      <Ionicons name="close" size={wp(6)} color="#333" />
    </TouchableOpacity>

    <Text style={{flex: 1, marginLeft: wp(3), color: "#333"}}>
      {selectedMessages.length} selected
    </Text>

    <TouchableOpacity
      style={styles.barBtn}
      onPress={() =>
        navigation.navigate("ForwardScreen", {messages: selectedMessages})
      }>
      <Ionicons name="arrow-redo-outline" size={wp(5)} color={COLORS.primary} />
      <Text style={{marginLeft: wp(1), color: COLORS.primary}}>Forward</Text>
    </TouchableOpacity>

    <DeleteMessagesButton
      canDeleteForEveryone={selectedMessages.every((m) => m.sender === "me")}
      selectedMessages={selectedMessages}
      onRefresh={onDeleteSuccess}
    />
  </View>
) : (
  <View style={styles.inputContainer}>
    {/* {replyTo && (
      <View style={styles.replyBar}>
        <View style={styles.replyBarLine} />
        <View style={{flex: 1}}>
          {!!replyTo.text && (
            <Text numberOfLines={1} style={styles.replyBarText}>
              {replyTo.text}
            </Text>
          )}
          {!!replyTo.attachment && (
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
    )} */}
    {replyTo && (
  <View style={styles.replyBar}>
    <View style={styles.replyBarLine} />

    <View style={{ flex: 1 }}>
      <Text
        numberOfLines={2}
        ellipsizeMode="tail"
        style={styles.replyBarText}
      >
        {replyTo.text ||
          replyTo.message ||
          replyTo.content ||
          "Message"}
      </Text>

      {!!replyTo.attachment && (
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

    {copiedImageUrl && !pastedImage && (
  <View style={styles.pasteBar}>
    <Ionicons name="image-outline" size={wp(5)} color="#555" />
    <Text style={styles.pasteText}>Image copied</Text>
    <TouchableOpacity
      style={styles.pasteBtn}
      onPress={() => {
        setPastedImage({ uri: copiedImageUrl });
        setCopiedImageUrl(null);
      }}>
      <Text style={styles.pasteBtnText}>Paste</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => setCopiedImageUrl(null)}>
      <Ionicons name="close" size={20} />
    </TouchableOpacity>
  </View>
)}

{pastedImage && (
  <View style={styles.pasteBar}>
    <Image source={{ uri: pastedImage.uri }} style={styles.pasteThumb} />
    <Text style={styles.pasteText}>Image ready to send</Text>
    <TouchableOpacity style={styles.pasteBtn} onPress={sendPastedImage}>
  <Text style={styles.pasteBtnText}>Send</Text>
</TouchableOpacity>
    <TouchableOpacity onPress={() => setPastedImage(null)}>
      <Ionicons name="close" size={20} />
    </TouchableOpacity>
  </View>
)}
    <ChatInputBar
      inputText={inputText}
      setInputText={setInputText}
      onSend={(item) => sendMessage(item)}
      messageInputRef={messageInputRef}
      editingMessage={editingMessage}
      onCancelEdit={cancelEditMessage}
      onUpdateMessage={updateMessage}
    />
  </View>
)}
      </View>
      <Modal
        visible={showPinnedMessagesModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPinnedMessagesModal(false)}>
        <View style={styles.pinnedModalOverlay}>
          <View style={styles.pinnedModalCard}>
            <View style={styles.pinnedModalHeader}>
              <Text style={styles.pinnedModalTitle}>Pinned messages</Text>
              <TouchableOpacity onPress={() => setShowPinnedMessagesModal(false)}>
                <Ionicons name="close" size={22} color="#444" />
              </TouchableOpacity>
            </View>
            {pinnedMessages.length > 0 ? (
             
<FlatList
  data={pinnedMessages}
  keyExtractor={(item) => String(item.id)}
  contentContainerStyle={{ paddingVertical: wp(2) }}
  showsVerticalScrollIndicator={false}
  removeClippedSubviews={false}
  initialNumToRender={10}
  maxToRenderPerBatch={10}
  windowSize={5}
  renderItem={({ item }) => (
    <View style={styles.pinnedModalItem}>

      <TouchableOpacity
        style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
        activeOpacity={0.7}
        onPress={() => {
          setShowPinnedMessagesModal(false);
          scrollToReplyMessage(item.id);
        }}
      >
        <Ionicons
          name="pin"
          size={wp(4)}
          color={COLORS.primary}
        />

        <View style={{ flex: 1, marginLeft: wp(2) }}>
          <Text
            numberOfLines={1}
            style={styles.pinnedModalItemText}
          >
            {item.text || item.attachment?.name || "Attachment"}
          </Text>

          <Text style={styles.pinnedModalItemMeta}>
            {item.senderName || "Message"}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.pinnedUnpinBtn}
        activeOpacity={0.7}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        onPress={() => togglePinMessage(item, true)}
      >
        <MaterialCommunityIcons
          name="pin-off-outline"
          size={wp(5.5)}
          color="#E11D48"
        />
      </TouchableOpacity>

    </View>
  )}
/>
            ) : (
              <Text style={styles.pinnedModalEmpty}>No pinned messages yet.</Text>
            )}
          </View>
        </View>
      </Modal>
      {/* <Modal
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
             
  <View
    style={{
      flexDirection: "row",
      justifyContent: "space-around",
      alignItems: "center",
      alignSelf: "center",
      backgroundColor: "#fff",
      borderRadius: 30,
      paddingVertical: wp(2),
      paddingHorizontal: wp(4),
      marginTop: wp(4),
      marginBottom: wp(2),
      elevation: 5,
    }}
  >
    {emojis.map((e) => (
      <TouchableOpacity
        key={e}
        onPress={() => addReaction(e)}
        style={{ paddingHorizontal: wp(2) }}
      >
        <Text style={{ fontSize: wp(6) }}>{e}</Text>
      </TouchableOpacity>
    ))}
  </View>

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
            <View style={styles.actionBox}> */}
              {/* <View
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
              </View> */}
              {/* <View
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
              <ActionBtn
                icon={selectedMsg?.pinnedBy?.length ? "pin" : "pin-outline"}
                label={selectedMsg?.pinnedBy?.length ? "Unpin" : "Pin"}
                onPress={() => togglePinMessage(selectedMsg)}
              />
              <ActionBtn icon="copy-outline" label="Copy" onPress={copyMsg} />
            </View>
          </View>
        </TouchableOpacity>
      </Modal> */}


<Modal
  visible={showActionModal}
  transparent
  animationType="fade"
  onRequestClose={() => {
    setShowActionModal(false);
    setSelectedMsg(null);
  }}>
  <TouchableOpacity
    style={styles.modalOverlay}
    activeOpacity={1}
    onPress={() => {
      setShowActionModal(false);
      setSelectedMsg(null);
    }}>

    {/* ===== Selection header ===== */}
    

    <View>
      {/* ===== Emoji bar ===== */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-around",
          alignItems: "center",
          alignSelf: "center",
          backgroundColor: "#fff",
          borderRadius: 30,
          paddingVertical: wp(2),
          paddingHorizontal: wp(4),
          marginBottom: wp(2),
          elevation: 5,
        }}>
        {emojis.map((e) => (
          <TouchableOpacity
            key={e}
            onPress={() => addReaction(e)}
            style={{paddingHorizontal: wp(2)}}>
            <Text style={{fontSize: wp(6)}}>{e}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ===== Message preview ===== */}
      {/* <View style={styles.bubbleContainer}>
   <View
  style={[
    styles.bubble,
    selectedMsg?.status === "sent"
      ? styles.sentBubble
      : styles.receivedBubble,
  ]}>
          {selectedMsg?.attachment?.type ? (
            <Text
              style={{
                color: selectedMsg?.status !== "sent" ? "#000" : "#fff",
              }}>
              <Ionicons
                name="document-attach-outline"
                size={wp(4)}
                color={selectedMsg?.status !== "sent" ? "#000" : "#fff"}
              />
              {selectedMsg?.attachment?.type}
            </Text>
          ) : (
            <Text numberOfLines={2} style={styles.msgText}>
              {selectedMsg?.text}
            </Text>
          )}
        </View>
      </View> */}
<View style={styles.bubbleContainer}>
  <View
    style={[
      styles.bubble,
      selectedMsg?.status === "sent"
        ? styles.sentBubble
        : styles.receivedBubble,
    ]}
  >
    {selectedMsg?.deletedForEveryone ? (
      <Text style={styles.deletedMessage}>
        {selectedMsg?.deletedByMe
          ? "You deleted this message"
          : `This message was deleted by ${
              selectedMsg?.deletedByName || "another user"
            }`}
      </Text>
    ) : selectedMsg?.deletedForMe ? (
      <Text style={styles.deletedMessage}>
        You deleted this message for you
      </Text>
    ) : selectedMsg?.attachment?.type ? (
      <Text
        style={{
          color: selectedMsg?.status !== "sent" ? "#000" : "#fff",
        }}
      >
        <Ionicons
          name="document-attach-outline"
          size={wp(4)}
          color={selectedMsg?.status !== "sent" ? "#000" : "#fff"}
        />
        {selectedMsg?.attachment?.type}
      </Text>
    ) : (
      <Text numberOfLines={2} style={styles.msgText}>
        {selectedMsg?.text}
      </Text>
    )}
  </View>
</View>
      {/* ===== Menu: Edit / Pin / Copy ===== */}
      {/* <View style={styles.actionBox}>
        {selectedMsg?.status === "sent" && !selectedMsg?.attachment && (
          <ActionBtn icon="create-outline" label="Edit" onPress={editMsg} />
        )}
        <ActionBtn
          icon={selectedMsg?.pinnedBy?.length ? "pin" : "pin-outline"}
          label={selectedMsg?.pinnedBy?.length ? "Unpin" : "Pin"}
          onPress={() => togglePinMessage(selectedMsg)}
        />
        <ActionBtn icon="copy-outline" label="Copy" onPress={copyMsg} />
         <ActionBtn
    icon="checkmark-done-outline"
    label="Select"
    onPress={() => {
      toggleSelectMessage(selectedMsg); // turns on selection mode with this message ticked
      setShowActionModal(false);
      setSelectedMsg(null);
    }}
    
  />

      </View> */}
      <View style={styles.actionBox}>
  {selectedMsg?.status === "sent" && !selectedMsg?.attachment && (
    <ActionBtn icon="create-outline" label="Edit" onPress={editMsg} />
  )}

  {/* Reply */}
  <ActionBtn
    icon="arrow-undo-outline"
    label="Reply"
    onPress={() => {
      setReplyTo(selectedMsg);
      setShowActionModal(false);
      setSelectedMsg(null);
    }}
  />

  {/* Pin / Unpin */}
  <ActionBtn
    icon={selectedMsg?.pinnedBy?.length ? "pin" : "pin-outline"}
    label={selectedMsg?.pinnedBy?.length ? "Unpin" : "Pin"}
    onPress={() => togglePinMessage(selectedMsg)}
  />

  {/* Copy */}
  <ActionBtn icon="copy-outline" label="Copy" onPress={copyMsg} />

  {/* Forward */}
  <ActionBtn
    icon="arrow-redo-outline"
    label="Forward"
    onPress={() => {
      const msg = selectedMsg;
      setShowActionModal(false);
      setSelectedMsg(null);
      navigation.navigate("ForwardScreen", { messages: [msg] });
    }}
  />

  {/* Select */}
  <ActionBtn
    icon="checkmark-done-outline"
    label="Select"
    onPress={() => {
      toggleSelectMessage(selectedMsg);
      setShowActionModal(false);
      setSelectedMsg(null);
    }}
  />

  {/* Delete */}
 <ActionBtn
  icon="trash-outline"
  label="Delete"
  onPress={() => handleDeleteSelected()}
/>

</View>
    </View>
  </TouchableOpacity>
</Modal>





      <Modal
  visible={showDeleteChatModal}
  transparent
  animationType="fade"
  onRequestClose={() => setShowDeleteChatModal(false)}>
  <View style={styles.deleteOverlay}>
    <View style={styles.deleteCard}>
      <Text style={styles.deleteTitle}>Delete this chat?</Text>
      <Text style={styles.deleteDesc}>
        All messages will be removed for you. This cannot be undone.
      </Text>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={confirmDeleteChat}
        disabled={deletingChat}>
        <Text style={styles.deleteBtnText}>
          {deletingChat ? "Deleting..." : "Delete chat"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.cancelBtn}
        onPress={() => setShowDeleteChatModal(false)}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
    </SafeAreaView>
  );
};

// const ActionBtn = ({icon, label, onPress}) => (
//   <TouchableOpacity onPress={onPress} style={styles.actionRow}>
//     <Ionicons name={icon} size={20} color="#333" />
//     <Text style={styles.actionText}>{label}</Text>
//   </TouchableOpacity>
// );
const ActionBtn = ({icon, label, onPress, danger}) => (
  <TouchableOpacity onPress={onPress} style={styles.actionRow}>
    <Ionicons name={icon} size={20} color={danger ? "#E11D48" : "#333"} />
    <Text style={[styles.actionText, danger && {color: "#E11D48"}]}>{label}</Text>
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
  headerIcon: {padding: wp(1.5), marginLeft: wp(1)},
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
  pinnedBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    marginHorizontal: wp(3),
    marginTop: wp(2),
    borderRadius: wp(2),
    padding: wp(2.5),
  },
  pinnedLabel: {
    fontSize: wp(2.7),
    color: COLORS.primary,
    fontWeight: "600",
  },
  pinnedText: {
    fontSize: wp(3),
    color: "#444",
    marginTop: 2,
  },
  pinnedModalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  pinnedModalCard: {
    backgroundColor: "#fff",
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    maxHeight: hp(60),
    padding: wp(4),
  },
  pinnedModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: wp(2),
  },
  pinnedModalTitle: {
    fontSize: wp(4),
    fontWeight: "700",
    color: "#222",
  },
  pinnedModalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: wp(2),
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },
  pinnedModalItemText: {
    fontSize: wp(3.2),
    color: "#222",
  },
  pinnedModalItemMeta: {
    fontSize: wp(2.6),
    color: "#777",
    marginTop: 2,
  },
  pinnedModalEmpty: {
    textAlign: "center",
    paddingVertical: wp(4),
    color: "#777",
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
  searchBar: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#fff",
  paddingHorizontal: wp(3),
},
searchInput: {flex: 1, fontSize: wp(3.8), paddingVertical: hp(1)},
deleteOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
},
deleteCard: {
  width: wp(85),
  backgroundColor: "#fff",
  borderRadius: wp(5),
  padding: wp(5),
},
deleteTitle: {fontSize: wp(4.5), fontWeight: "700", color: "#111"},
deleteDesc: {fontSize: wp(3.5), color: "#666", marginTop: hp(1)},
deleteBtn: {
  backgroundColor: "#FDECEC",
  borderRadius: wp(3),
  paddingVertical: hp(1.5),
  alignItems: "center",
  marginTop: hp(2.5),
},
deleteBtnText: {color: "#E11D48", fontSize: wp(4), fontWeight: "600"},
cancelBtn: {paddingVertical: hp(1.5), alignItems: "center", marginTop: hp(0.5)},
cancelText: {color: "#555", fontSize: wp(4)},
modalHeader: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  height: hp(12),
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: wp(4),
  backgroundColor: "#fff",
},
selLeft: {flex: 1, flexDirection: "row", alignItems: "center"},
selRight: {flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end"},
selectionBar: {
  flexDirection: "row",
  alignItems: "center",
  paddingHorizontal: wp(4),
  paddingVertical: hp(1.5),
  backgroundColor: "#fff",
  borderTopWidth: 1,
  borderColor: "#eee",
},
barBtn: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: COLORS.primary + "15",
  paddingHorizontal: wp(3),
  paddingVertical: hp(1),
  borderRadius: wp(2),
},
scrollDownBtn: {
  position: "absolute",
  right: wp(4),
  bottom: hp(3),
  width: wp(10),
  height: wp(10),
  borderRadius: wp(5),
  backgroundColor: "#fff",
  justifyContent: "center",
  alignItems: "center",
  elevation: 5,
  shadowColor: "#000",
  shadowOpacity: 0.2,
  shadowRadius: 3,
  shadowOffset: { width: 0, height: 1 },
},
scrollDownBadge: {
  position: "absolute",
  top: -wp(2),
  right: -wp(1),
  minWidth: wp(5),
  height: wp(5),
  borderRadius: wp(2.5),
  backgroundColor: COLORS.primary,
  justifyContent: "center",
  alignItems: "center",
  paddingHorizontal: wp(1),
},
scrollDownBadgeText: {
  color: "#fff",
  fontSize: wp(2.8),
  fontWeight: "700",
},
pinnedUnpinBtn: {
  padding: wp(1),
  marginLeft: wp(2),
},
searchCount: { fontSize: wp(3.2), color: "#666", marginHorizontal: wp(2) },
searchArrow: { paddingHorizontal: wp(1.5) },
pasteBar: {
  flexDirection: "row",
  alignItems: "center",
  padding: wp(2),
  backgroundColor: "#f1f1f1",
},
pasteThumb: { width: wp(12), height: wp(12), borderRadius: 6, marginRight: wp(2) },
pasteText: { flex: 1, marginLeft: wp(2), color: "#333", fontSize: wp(3.4) },
pasteBtn: {
  backgroundColor: COLORS.primary,
  paddingHorizontal: wp(4),
  paddingVertical: hp(0.8),
  borderRadius: wp(5),
  marginRight: wp(3),
},
pasteBtnText: { color: "#fff", fontWeight: "600", fontSize: wp(3.4) },
deletedMessage: { fontSize: wp(3.3), color: "#E11D48", fontStyle: "italic" },
});