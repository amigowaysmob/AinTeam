// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Audio } from "expo-av";
// // import * as FileSystem from "expo-file-system";
// import * as FileSystem from "expo-file-system/legacy";
// import React, { useEffect, useRef, useState } from "react";
// import {
//   ActivityIndicator,
//   Image,
//   Pressable,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { useToast } from "../../constants/ToastContext";
// import MediaViewerModal from "./MediaView";

// const ChatMessageItem = ({
//   item,
//   selectionMode,
//   selectedMessages,
//   toggleSelectMessage,
//   setSelectedMsg,
//   setShowActionModal,
//   setReplyTo,
//   swipeRefs,
//   messageInputRef,
//   scrollToReplyMessage,
// }) => {
//   const isMe = item.sender == "me";
//   const isSelected = selectedMessages.find((m) => m.id === item.id);
//   const { showToast } = useToast();
//   const soundRef = useRef(null);
//   const [playingId, setPlayingId] = useState(null);
//   const [loadingId, setLoadingId] = useState(null);

//   const [viewerVisible, setViewerVisible] = useState(false);
//   const [viewerUri, setViewerUri] = useState(null);
//   const [viewerType, setViewerType] = useState(null);
//   const [downloading, setDownloading] = useState(false);
//   const [downloadProgress, setDownloadProgress] = useState({});
//   const [expanded, setExpanded] = useState(false);
//   const downloadMedia = async (uri, type = "file", name = "", messageId) => {
//     try {
//       if (!uri) return;

//       setDownloadProgress((prev) => ({
//         ...prev,
//         [messageId]: 0,
//       }));

//       const isRemote = uri.startsWith("http");

//       let fileName = name || uri.split("/").pop() || `${type}_${Date.now()}`;

//       if (!fileName.includes(".")) {
//         const ext =
//           type === "image"
//             ? ".jpg"
//             : type === "video"
//               ? ".mp4"
//               : type === "audio"
//                 ? ".mp3"
//                 : ".bin";

//         fileName += ext;
//       }
//       const cachePath = FileSystem.cacheDirectory + fileName;
//       const result = await FileSystem.downloadAsync(uri, cachePath, {
//         progressDivider: 1,
//         progress: (data) => {
//           const total = data.totalBytesExpectedToWrite;
//           if (!total || total === 0) return;
//           const progress = data.totalBytesWritten / total;
//           setDownloadProgress((prev) => ({
//             ...prev,
//             [messageId]: Math.min(Math.max(progress, 0), 1),
//           }));
//         },
//       });
//       let localUri = result.uri;
//       let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

//       if (!directoryUri) {
//         const permission =
//           await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

//         if (!permission.granted) {
//           return;
//         }

//         directoryUri = permission.directoryUri;
//         await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
//       }

//       const mime =
//         type === "image"
//           ? "image/jpeg"
//           : type === "video"
//             ? "video/mp4"
//             : type === "audio"
//               ? "audio/mpeg"
//               : "application/octet-stream";
//       const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
//         directoryUri,
//         fileName,
//         mime,
//       );
//       const base64 = await FileSystem.readAsStringAsync(localUri, {
//         encoding: FileSystem.EncodingType.Base64,
//       });
//       await FileSystem.StorageAccessFramework.writeAsStringAsync(
//         fileUri,
//         base64,
//         {
//           encoding: FileSystem.EncodingType.Base64,
//         },
//       );
//       showToast?.("Downloaded successfully", "success");
//     } catch (e) {
//       console.log("DOWNLOAD ERROR:", e);
//       showToast?.("Download failed", "error");
//     } finally {
//       setTimeout(() => {
//         setDownloadProgress((prev) => ({
//           ...prev,
//           [messageId]: null,
//         }));
//       }, 500);
//     }
//   };
//   useEffect(() => {
//     // console?.log(JSON.stringify(item, null, 2));
//     return () => {
//       if (soundRef.current) {
//         soundRef.current.unloadAsync();
//       }
//     };
//   }, []);

//   const [position, setPosition] = useState(0);
//   const [duration, setDuration] = useState(0);
//   const formatTime = (millis = 0) => {
//     const sec = Math.floor(millis / 1000);
//     const min = Math.floor(sec / 60);
//     return `${min}:${String(sec % 60).padStart(2, "0")}`;
//   };
//   const handleAudioPress = async (uri, id) => {
//     try {
//       if (playingId === id && soundRef.current) {
//         const status = await soundRef.current.getStatusAsync();
//         if (status.isPlaying) {
//           await soundRef.current.pauseAsync();
//           setPlayingId(null);
//         } else {
//           await soundRef.current.playAsync();
//           setPlayingId(id);
//         }

//         return;
//       }
//       setLoadingId(id);
//       if (soundRef.current) {
//         await soundRef.current.unloadAsync();
//         soundRef.current = null;
//       }
//       const { sound } = await Audio.Sound.createAsync(
//         {
//           uri: `https://icspro.in/${uri}`,
//         },
//         {
//           shouldPlay: true,
//         },
//       );
//       soundRef.current = sound;
//       setLoadingId(null);
//       setPlayingId(id);
//       sound.setOnPlaybackStatusUpdate((status) => {
//         if (!status.isLoaded) return;
//         setPosition(status.positionMillis || 0);
//         setDuration(status.durationMillis || 0);
//         if (status.didJustFinish) {
//           setPlayingId(null);
//           setPosition(0);
//         }
//       });
//     } catch (e) {
//       console.log(e);
//       setLoadingId(null);
//     }
//   };
//   const openMedia = (uri, type) => {
//     setViewerUri(uri);
//     setViewerType(type);
//     setViewerVisible(true);
//   };
//   const handleDownload = (url, name) => {
//     console.log("Download file:", url, name);
//     alert("Download started (connect file system logic here)");
//   };

//   const renderFileBox = (file) => {
//     const messageId = item._id || item.id;
//     const progress = downloadProgress?.[messageId];
//     const isValidNumber = typeof progress === "number" && !isNaN(progress);
//     const isDownloading = isValidNumber && progress > 0 && progress < 1;
//     const progressPercent = isValidNumber ? Math.round(progress * 100) : 0;

//     return (
//       <View style={styles.fileBox}>
//         <Ionicons name="document-attach-outline" size={wp(6)} color="#555" />
//         <View style={{ marginHorizontal: 10, flex: 1 }}>
//           <Text numberOfLines={1} style={styles.fileName}>
//             {file?.name || "Unknown file"}
//           </Text>
//           <Text style={styles.fileSize}>{file.size || "Unknown size"}</Text>
//           {/* Progress text */}
//           {isValidNumber && progress >= 0 && progress < 1 && (
//             <Text
//               style={{ fontSize: wp(2.5), color: COLORS.primary, marginTop: 2 }}
//             >
//               {progress === 0
//                 ? "Starting download..."
//                 : `Downloading... ${progressPercent}%`}
//             </Text>
//           )}
//         </View>
//         <TouchableOpacity
//           disabled={downloading}
//           onPress={() =>
//             downloadMedia(
//               `https://icspro.in/${file.url}`,
//               file.type,
//               file.name,
//               messageId,
//             )
//           }
//           style={[
//             styles.downloadBtn,
//             { backgroundColor: COLORS.primary },
//             downloading && { opacity: 0.8 },
//           ]}
//         >
//           {downloading ? (
//             <View style={{ alignItems: "center", justifyContent: "center" }}>
//               <ActivityIndicator size="small" color="#fff" />
//               <Text style={{ color: "#fff", fontSize: wp(2.5), marginTop: 2 }}>
//                 {progressPercent}%
//               </Text>
//             </View>
//           ) : (
//             <Ionicons name="download-outline" size={20} color="#fff" />
//           )}
//         </TouchableOpacity>
//       </View>
//     );
//   };
//   return (
//     <>
//       <MediaViewerModal
//         visible={viewerVisible}
//         uri={viewerUri}
//         type={viewerType}
//         onClose={() => setViewerVisible(false)}
//       />
//       <View
//         ref={(ref) => {
//           if (ref) swipeRefs.current.set(item.id, ref);
//         }}
//       >
//         <TouchableOpacity
//           disabled={item?.deleted}
//           style={{ flex: 1 }}
//           activeOpacity={0.9}
//           onLongPress={() => toggleSelectMessage(item)}
//           onPress={() => {
//             if (selectionMode) {
//               toggleSelectMessage(item);
//               return;
//             }
//             setSelectedMsg(item);
//             setShowActionModal(true);
//           }}
//         >
//           {/* <Text>{JSON.stringify(item)}</Text> */}
//           <View
//             style={[
//               styles.row,
//               isMe ? styles.right : styles.left,
//               isSelected && {
//                 opacity: 0.6,
//                 backgroundColor: COLORS?.primary + 85,
//                 borderRadius: wp(2),
//               },
//             ]}
//           >
//             <View
//               style={[
//                 styles.bubble,
//                 isMe ? styles.myBubble : styles.theirBubble,
//               ]}
//             >
//               {item?.replyTo?.text && (
//                 <Pressable
//                   onPress={() => {
//                     scrollToReplyMessage(item?.replyTo?.id);
//                   }}
//                   //  replyTo {"attachment": null, "deleted": false, "edited": false, "forwardedFrom": null, "id": "6a4cf2ee9e49e20a51cac86b", "readBy": ["6a476446b913e476472145bd"], "replyTo": null, "sender": "them", "senderName": "Nantha kumar .S", "starred": false, "status": "them", "text": "hi", "time": "6:07 pm"}
//                   // need to scroll to that message
//                   style={{
//                     backgroundColor: "#E5F9FF",
//                     borderRadius: wp(2),
//                     borderLeftWidth: wp(0.5),
//                     borderColor: COLORS?.primary,
//                     paddingHorizontal: wp(2),
//                     padding: wp(1),
//                   }}
//                 >
//                   <Text
//                     style={{
//                       fontFamily: "Poppins_400Regular",
//                       fontSize: wp(2.8),
//                     }}
//                     numberOfLines={2}
//                   >
//                     {item?.replyTo?.text}
//                   </Text>
//                 </Pressable>
//               )}

//               {item?.forwardedFrom && (
//                 <Text
//                   numberOfLines={1}
//                   style={[
//                     styles.senderName,
//                     {
//                       fontSize: wp(2.5),
//                       fontFamily: "Poppins_400Regular",
//                       color: isMe ? "#fff" : "#000",
//                     },
//                   ]}
//                 >
//                   {"↱ Forwarded"}
//                 </Text>
//               )}
//               {!!item.text && (
//                 <>
//                   <Text
//                     numberOfLines={item?.deleted ? 1 : expanded ? undefined : 5}
//                     style={[
//                       {
//                         color: isMe ? "#fff" : "#222",
//                         fontFamily: "Poppins_400Regular",
//                         fontSize: wp(3.4),
//                       },
//                       item?.deleted && {
//                         color: isMe ? "#fff" : "#666",
//                         fontStyle: "italic",
//                         fontSize: wp(2.9),
//                       },
//                     ]}
//                   >
//                     {item.text}
//                   </Text>
//                   {!item?.deleted && item.text?.length > 120 && (
//                     <TouchableOpacity
//                       onPress={() => setExpanded((prev) => !prev)}
//                     >
//                       <Text
//                         style={{
//                           color: isMe ? "#fff" : COLORS.primary,
//                           marginTop: 4,
//                           fontSize: wp(3.5),
//                           fontFamily: "Poppins_600SemiBold",
//                           zIndex: 99999,
//                         }}
//                       >
//                         {expanded ? "Show less" : "Show more"}
//                       </Text>
//                     </TouchableOpacity>
//                   )}
//                 </>
//               )}
//               {item?.reaction &&
//                 !item?.deleted &&
//                 Object.entries(item.reaction).map(([emoji, users]) => (
//                   <Text key={emoji} style={{ fontSize: wp(3) }}>
//                     {emoji}
//                   </Text>
//                 ))}
//               {item.attachment && (
//                 <>
//                   {item.attachment.type === "image" && (
//                     <TouchableOpacity
//                       onPress={() =>
//                         openMedia(
//                           `https://icspro.in/${item.attachment.url}`,
//                           "image",
//                         )
//                       }
//                     >
//                       <Image
//                         source={{
//                           uri: `https://icspro.in/${item.attachment.url}`,
//                         }}
//                         style={styles.image}
//                       />
//                     </TouchableOpacity>
//                   )}
//                   {item.attachment.type === "video" && (
//                     <TouchableOpacity
//                       onPress={() =>
//                         openMedia(
//                           `https://icspro.in/${item.attachment.url}`,
//                           "video",
//                         )
//                       }
//                       style={styles.videoBox}
//                     >
//                       <Ionicons name="play-circle" size={wp(10)} color="#fff" />
//                       <Text style={styles.videoText}>Tap to play video</Text>
//                     </TouchableOpacity>
//                   )}

//                   {item.attachment.type === "audio" && (
//                     <TouchableOpacity
//                       onPress={() =>
//                         handleAudioPress(item.attachment.url, item.id)
//                       }
//                       style={[
//                         styles.audioBox,
//                         {
//                           backgroundColor: isMe ? "#DCF8C6" : "#f9f9f9",
//                         },
//                       ]}
//                     >
//                       {playingId == item?.id ? (
//                         <Image
//                           style={{
//                             width: wp(30),
//                             height: wp(12),
//                           }}
//                           source={require("../../assets/mxj_files-soundwave.gif")}
//                         />
//                       ) : (
//                         <Text
//                           numberOfLines={1}
//                           style={{
//                             fontFamily: "Poppins_400Regular",
//                             fontSize: wp(2.5),
//                             maxWidth: hp(20),
//                             textTransform: "capitalize",
//                           }}
//                         >
//                           {item?.attachment?.name || "Audio"}
//                         </Text>
//                       )}

//                       {loadingId === item.id ? (
//                         <View
//                           style={{
//                             width: wp(10),
//                           }}
//                         >
//                           <ActivityIndicator
//                             size="small"
//                             color={COLORS.primary}
//                           />
//                         </View>
//                       ) : (
//                         <Ionicons
//                           name={
//                             playingId === item.id
//                               ? "pause-circle"
//                               : "play-circle"
//                           }
//                           size={wp(10)}
//                           color={COLORS.primary}
//                         />
//                       )}
//                       <View style={{ flex: 1, marginHorizontal: wp(1) }}>
//                         <View style={styles.waveContainer}>
//                           <View
//                             style={[
//                               styles.waveProgress,
//                               {
//                                 width:
//                                   playingId === item.id && duration > 0
//                                     ? `${(position / duration) * 100}%`
//                                     : "0%",
//                               },
//                             ]}
//                           />
//                         </View>
//                         <View
//                           style={{
//                             flexDirection: "row",
//                             justifyContent: "space-between",
//                             marginTop: 4,
//                           }}
//                         >
//                           <Text style={styles.audioTime}>
//                             {formatTime(playingId === item.id ? position : 0)}
//                           </Text>

//                           <Text style={styles.audioTime}>
//                             {formatTime(duration)}
//                           </Text>
//                         </View>
//                       </View>
//                     </TouchableOpacity>
//                   )}

//                   {!["image", "video", "audio"].includes(
//                     item.attachment.type,
//                   ) && renderFileBox(item.attachment)}
//                 </>
//               )}
//               <View
//                 style={{
//                   flexDirection: "row",
//                   justifyContent: "flex-end",
//                   alignItems: "center",
//                 }}
//               >
//                 {item?.edited && (
//                   <Text
//                     numberOfLines={1}
//                     style={[
//                       styles.senderName,
//                       {
//                         fontSize: wp(2.4),
//                         fontFamily: "Poppins_400Regular",
//                         lineHeight: wp(6),
//                         marginRight: wp(1),
//                         color: isMe ? "#fff" : "#0000",
//                         fontStyle: "italic",
//                       },
//                     ]}
//                   >
//                     {"edited"}
//                   </Text>
//                 )}
//                 <Text
//                   style={[
//                     styles.time,
//                     {
//                       color: isMe ? "#fff" : "#222",
//                     },
//                   ]}
//                 >
//                   {item?.time}
//                 </Text>

//                 {isMe && (
//                   <View
//                     style={{
//                       flexDirection: "row",
//                       alignItems: "center",
//                       marginTop: 2,
//                     }}
//                   >
//                     {item?.readBy?.length > 0 ? (
//                       <Ionicons
//                         name="checkmark-done-outline"
//                         size={wp(4)}
//                         color="#fff"
//                         style={{ marginLeft: 4 }}
//                       />
//                     ) : (
//                       <Ionicons
//                         name="checkmark-outline"
//                         size={wp(4)}
//                         color={isMe ? "#fff" : "#fff"}
//                         style={{ marginLeft: 4 }}
//                       />
//                     )}
//                   </View>
//                 )}
//               </View>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </View>
//     </>
//   );
// };
// export default React.memo(ChatMessageItem);
// const styles = StyleSheet.create({
//   row: { marginVertical: hp(0.5) },
//   left: { alignItems: "flex-start" },
//   right: { alignItems: "flex-end" },

//   bubble: {
//     maxWidth: "75%",
//     padding: wp(2),
//     borderRadius: wp(2),
//   },

//   myBubble: {
//     backgroundColor: COLORS.primary + "99",
//   },
//   audioBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 10,
//     borderRadius: 20,
//     minWidth: wp(60),
//   },
//   waveContainer: {
//     height: 4,
//     backgroundColor: "#D8D8D8",
//     borderRadius: 2,
//     overflow: "hidden",
//   },
//   waveProgress: {
//     height: 4,
//     backgroundColor: COLORS.primary,
//     borderRadius: 2,
//   },

//   audioTime: {
//     fontSize: wp(2.5),
//     color: "#555",
//     fontFamily: "Poppins_400Regular",
//   },

//   theirBubble: {
//     backgroundColor: "#fff",
//   },

//   image: {
//     width: wp(25),
//     height: wp(25),
//     borderRadius: 6,
//   },

//   videoBox: {
//     width: wp(45),
//     height: wp(30),
//     backgroundColor: "#000",
//     justifyContent: "center",
//     alignItems: "center",
//     borderRadius: 10,
//   },

//   videoText: {
//     color: "#fff",
//     fontSize: wp(2.5),
//   },
//   fileBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F2F2F2",
//     padding: 12,
//     borderRadius: 12,
//     marginTop: 6,
//   },
//   fileName: {
//     color: "#222",
//     fontFamily: "Poppins_400Regular",
//     fontSize: wp(3),
//   },

//   fileSize: {
//     fontSize: wp(2.5),
//     color: "#777",
//     fontFamily: "Poppins_400Regular",
//   },
//   downloadBtn: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#2E86DE",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   audioBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#444",
//     padding: 10,
//     borderRadius: 12,
//   },
//   time: {
//     fontSize: wp(2.5),
//     marginTop: hp(0.3),
//     opacity: 0.6,
//     textAlign: "right",
//   },
//   swipeActionArea: {
//     justifyContent: "center",
//     alignItems: "center",
//     width: wp(25),
//   },

//   swipeHint: { fontWeight: "600" },
// });



// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Audio } from "expo-av";
// // import * as FileSystem from "expo-file-system";
// import * as FileSystem from "expo-file-system/legacy";
// import React, { useEffect, useRef, useState } from "react";
// import {
//   ActivityIndicator,
//   Image,
//   Pressable,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { useToast } from "../../constants/ToastContext";
// import MediaViewerModal from "./MediaView";

// const ChatMessageItem = ({
//   item,
//   selectionMode,
//   selectedMessages,
//   toggleSelectMessage,
//   setSelectedMsg,
//   setShowActionModal,
//   setReplyTo,
//   swipeRefs,
//   messageInputRef,
//   scrollToReplyMessage,
// }) => {
//   const isMe = item.sender == "me";
//   const isSelected = selectedMessages.find((m) => m.id === item.id);
//   const { showToast } = useToast();
//   const soundRef = useRef(null);
//   const [playingId, setPlayingId] = useState(null);
//   const [loadingId, setLoadingId] = useState(null);

//   const [viewerVisible, setViewerVisible] = useState(false);
//   const [viewerUri, setViewerUri] = useState(null);
//   const [viewerType, setViewerType] = useState(null);
//   const [downloading, setDownloading] = useState(false);
//   const [downloadProgress, setDownloadProgress] = useState({});
//   const [expanded, setExpanded] = useState(false);
//   const downloadMedia = async (uri, type = "file", name = "", messageId) => {
//     try {
//       if (!uri) return;

//       setDownloadProgress((prev) => ({
//         ...prev,
//         [messageId]: 0,
//       }));

//       const isRemote = uri.startsWith("http");

//       let fileName = name || uri.split("/").pop() || `${type}_${Date.now()}`;

//       if (!fileName.includes(".")) {
//         const ext =
//           type === "image"
//             ? ".jpg"
//             : type === "video"
//               ? ".mp4"
//               : type === "audio"
//                 ? ".mp3"
//                 : ".bin";

//         fileName += ext;
//       }
//       const cachePath = FileSystem.cacheDirectory + fileName;
//       const result = await FileSystem.downloadAsync(uri, cachePath, {
//         progressDivider: 1,
//         progress: (data) => {
//           const total = data.totalBytesExpectedToWrite;
//           if (!total || total === 0) return;
//           const progress = data.totalBytesWritten / total;
//           setDownloadProgress((prev) => ({
//             ...prev,
//             [messageId]: Math.min(Math.max(progress, 0), 1),
//           }));
//         },
//       });
//       let localUri = result.uri;
//       let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

//       if (!directoryUri) {
//         const permission =
//           await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

//         if (!permission.granted) {
//           return;
//         }

//         directoryUri = permission.directoryUri;
//         await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
//       }

//       const mime =
//         type === "image"
//           ? "image/jpeg"
//           : type === "video"
//             ? "video/mp4"
//             : type === "audio"
//               ? "audio/mpeg"
//               : "application/octet-stream";
//       const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
//         directoryUri,
//         fileName,
//         mime,
//       );
//       const base64 = await FileSystem.readAsStringAsync(localUri, {
//         encoding: FileSystem.EncodingType.Base64,
//       });
//       await FileSystem.StorageAccessFramework.writeAsStringAsync(
//         fileUri,
//         base64,
//         {
//           encoding: FileSystem.EncodingType.Base64,
//         },
//       );
//       showToast?.("Downloaded successfully", "success");
//     } catch (e) {
//       console.log("DOWNLOAD ERROR:", e);
//       showToast?.("Download failed", "error");
//     } finally {
//       setTimeout(() => {
//         setDownloadProgress((prev) => ({
//           ...prev,
//           [messageId]: null,
//         }));
//       }, 500);
//     }
//   };
//   useEffect(() => {
//     // console?.log(JSON.stringify(item, null, 2));
//     return () => {
//       if (soundRef.current) {
//         soundRef.current.unloadAsync();
//       }
//     };
//   }, []);

//   const [position, setPosition] = useState(0);
//   const [duration, setDuration] = useState(0);
//   const formatTime = (millis = 0) => {
//     const sec = Math.floor(millis / 1000);
//     const min = Math.floor(sec / 60);
//     return `${min}:${String(sec % 60).padStart(2, "0")}`;
//   };
//   const handleAudioPress = async (uri, id) => {
//     try {
//       if (playingId === id && soundRef.current) {
//         const status = await soundRef.current.getStatusAsync();
//         if (status.isPlaying) {
//           await soundRef.current.pauseAsync();
//           setPlayingId(null);
//         } else {
//           await soundRef.current.playAsync();
//           setPlayingId(id);
//         }

//         return;
//       }
//       setLoadingId(id);
//       if (soundRef.current) {
//         await soundRef.current.unloadAsync();
//         soundRef.current = null;
//       }
//       const { sound } = await Audio.Sound.createAsync(
//         {
//           uri: `https://icspro.in/${uri}`,
//         },
//         {
//           shouldPlay: true,
//         },
//       );
//       soundRef.current = sound;
//       setLoadingId(null);
//       setPlayingId(id);
//       sound.setOnPlaybackStatusUpdate((status) => {
//         if (!status.isLoaded) return;
//         setPosition(status.positionMillis || 0);
//         setDuration(status.durationMillis || 0);
//         if (status.didJustFinish) {
//           setPlayingId(null);
//           setPosition(0);
//         }
//       });
//     } catch (e) {
//       console.log(e);
//       setLoadingId(null);
//     }
//   };
//   const openMedia = (uri, type) => {
//     setViewerUri(uri);
//     setViewerType(type);
//     setViewerVisible(true);
//   };
//   const handleDownload = (url, name) => {
//     console.log("Download file:", url, name);
//     alert("Download started (connect file system logic here)");
//   };

//   const renderFileBox = (file) => {
//     const messageId = item._id || item.id;
//     const progress = downloadProgress?.[messageId];
//     const isValidNumber = typeof progress === "number" && !isNaN(progress);
//     const isDownloading = isValidNumber && progress > 0 && progress < 1;
//     const progressPercent = isValidNumber ? Math.round(progress * 100) : 0;

//     return (
//       <View style={styles.fileBox}>
//         <Ionicons name="document-attach-outline" size={wp(6)} color="#555" />
//         <View style={{ marginHorizontal: 10, flex: 1 }}>
//           <Text numberOfLines={1} style={styles.fileName}>
//             {file?.name || "Unknown file"}
//           </Text>
//           <Text style={styles.fileSize}>{file.size || "Unknown size"}</Text>
//           {/* Progress text */}
//           {isValidNumber && progress >= 0 && progress < 1 && (
//             <Text
//               style={{ fontSize: wp(2.5), color: COLORS.primary, marginTop: 2 }}
//             >
//               {progress === 0
//                 ? "Starting download..."
//                 : `Downloading... ${progressPercent}%`}
//             </Text>
//           )}
//         </View>
//         <TouchableOpacity
//           disabled={downloading}
//           onPress={() =>
//             downloadMedia(
//               `https://icspro.in/${file.url}`,
//               file.type,
//               file.name,
//               messageId,
//             )
//           }
//           style={[
//             styles.downloadBtn,
//             { backgroundColor: COLORS.primary },
//             downloading && { opacity: 0.8 },
//           ]}
//         >
//           {downloading ? (
//             <View style={{ alignItems: "center", justifyContent: "center" }}>
//               <ActivityIndicator size="small" color="#fff" />
//               <Text style={{ color: "#fff", fontSize: wp(2.5), marginTop: 2 }}>
//                 {progressPercent}%
//               </Text>
//             </View>
//           ) : (
//             <Ionicons name="download-outline" size={20} color="#fff" />
//           )}
//         </TouchableOpacity>
//       </View>
//     );
//   };
//   return (
//     <>
//       <MediaViewerModal
//         visible={viewerVisible}
//         uri={viewerUri}
//         type={viewerType}
//         onClose={() => setViewerVisible(false)}
//       />
//       <View
//         ref={(ref) => {
//           if (ref) swipeRefs.current.set(item.id, ref);
//         }}
//       >
//         <TouchableOpacity
//           disabled={item?.deleted}
//           style={{ flex: 1 }}
//           activeOpacity={0.9}
//           onLongPress={() => toggleSelectMessage(item)}
//           onPress={() => {
//             if (selectionMode) {
//               toggleSelectMessage(item);
//               return;
//             }
//             setSelectedMsg(item);
//             setShowActionModal(true);
//           }}
//         >
//           {/* <Text>{JSON.stringify(item)}</Text> */}
//           <View
//             style={[
//               styles.row,
//               isMe ? styles.right : styles.left,
//               isSelected && {
//                 opacity: 0.6,
//                 backgroundColor: COLORS?.primary + 85,
//                 borderRadius: wp(2),
//               },
//             ]}
//           >
//             <View
//               style={[
//                 styles.bubble,
//                 isMe ? styles.myBubble : styles.theirBubble,
//               ]}
//             >
//               {item?.replyTo?.text && (
//                 <Pressable
//                   onPress={() => {
//                     scrollToReplyMessage(item?.replyTo?.id);
//                   }}
//                   //  replyTo {"attachment": null, "deleted": false, "edited": false, "forwardedFrom": null, "id": "6a4cf2ee9e49e20a51cac86b", "readBy": ["6a476446b913e476472145bd"], "replyTo": null, "sender": "them", "senderName": "Nantha kumar .S", "starred": false, "status": "them", "text": "hi", "time": "6:07 pm"}
//                   // need to scroll to that message
//                   style={{
//                     backgroundColor: "#E5F9FF",
//                     borderRadius: wp(2),
//                     borderLeftWidth: wp(0.5),
//                     borderColor: COLORS?.primary,
//                     paddingHorizontal: wp(2),
//                     padding: wp(1),
//                   }}
//                 >
//                   <Text
//                     style={{
//                       fontFamily: "Poppins_400Regular",
//                       fontSize: wp(2.8),
//                     }}
//                     numberOfLines={2}
//                   >
//                     {item?.replyTo?.text}
//                   </Text>
//                 </Pressable>
//               )}

//               {item?.forwardedFrom && (
//                 <Text
//                   numberOfLines={1}
//                   style={[
//                     styles.senderName,
//                     {
//                       fontSize: wp(2.5),
//                       fontFamily: "Poppins_400Regular",
//                       color: isMe ? "#fff" : "#000",
//                     },
//                   ]}
//                 >
//                   {"↱ Forwarded"}
//                 </Text>
//               )}
//               {!!item.text && (
//                 <>
//                   <Text
//                     numberOfLines={item?.deleted ? 1 : expanded ? undefined : 5}
//                     style={[
//                       {
//                         color: isMe ? "#fff" : "#222",
//                         fontFamily: "Poppins_400Regular",
//                         fontSize: wp(3.4),
//                       },
//                       item?.deleted && {
//                         color: isMe ? "#fff" : "#666",
//                         fontStyle: "italic",
//                         fontSize: wp(2.9),
//                       },
//                     ]}
//                   >
//                     {item.text}
//                   </Text>
//                   {!item?.deleted && item.text?.length > 120 && (
//                     <TouchableOpacity
//                       onPress={() => setExpanded((prev) => !prev)}
//                     >
//                       <Text
//                         style={{
//                           color: isMe ? "#fff" : COLORS.primary,
//                           marginTop: 4,
//                           fontSize: wp(3.5),
//                           fontFamily: "Poppins_600SemiBold",
//                           zIndex: 99999,
//                         }}
//                       >
//                         {expanded ? "Show less" : "Show more"}
//                       </Text>
//                     </TouchableOpacity>
//                   )}
//                 </>
//               )}
//               {item?.reaction &&
//                 !item?.deleted &&
//                 Object.entries(item.reaction).map(([emoji, users]) => (
//                   <Text key={emoji} style={{ fontSize: wp(3) }}>
//                     {emoji}
//                   </Text>
//                 ))}
//               {item.attachment && (
//                 <>
//                   {item.attachment.type === "image" && (
//                     <TouchableOpacity
//                       onPress={() =>
//                         openMedia(
//                           `https://icspro.in/${item.attachment.url}`,
//                           "image",
//                         )
//                       }
//                     >
//                       <Image
//                         source={{
//                           uri: `https://icspro.in/${item.attachment.url}`,
//                         }}
//                         style={styles.image}
//                       />
//                     </TouchableOpacity>
//                   )}
//                   {item.attachment.type === "video" && (
//                     <TouchableOpacity
//                       onPress={() =>
//                         openMedia(
//                           `https://icspro.in/${item.attachment.url}`,
//                           "video",
//                         )
//                       }
//                       style={styles.videoBox}
//                     >
//                       <Ionicons name="play-circle" size={wp(10)} color="#fff" />
//                       <Text style={styles.videoText}>Tap to play video</Text>
//                     </TouchableOpacity>
//                   )}

//                   {item.attachment.type === "audio" && (
//                     <TouchableOpacity
//                       onPress={() =>
//                         handleAudioPress(item.attachment.url, item.id)
//                       }
//                       style={[
//                         styles.audioBox,
//                         {
//                           backgroundColor: isMe ? "#DCF8C6" : "#f9f9f9",
//                         },
//                       ]}
//                     >
//                       {playingId == item?.id ? (
//                         <Image
//                           style={{
//                             width: wp(30),
//                             height: wp(12),
//                           }}
//                           source={require("../../assets/mxj_files-soundwave.gif")}
//                         />
//                       ) : (
//                         <Text
//                           numberOfLines={1}
//                           style={{
//                             fontFamily: "Poppins_400Regular",
//                             fontSize: wp(2.5),
//                             maxWidth: hp(20),
//                             textTransform: "capitalize",
//                           }}
//                         >
//                           {item?.attachment?.name || "Audio"}
//                         </Text>
//                       )}

//                       {loadingId === item.id ? (
//                         <View
//                           style={{
//                             width: wp(10),
//                           }}
//                         >
//                           <ActivityIndicator
//                             size="small"
//                             color={COLORS.primary}
//                           />
//                         </View>
//                       ) : (
//                         <Ionicons
//                           name={
//                             playingId === item.id
//                               ? "pause-circle"
//                               : "play-circle"
//                           }
//                           size={wp(10)}
//                           color={COLORS.primary}
//                         />
//                       )}
//                       <View style={{ flex: 1, marginHorizontal: wp(1) }}>
//                         <View style={styles.waveContainer}>
//                           <View
//                             style={[
//                               styles.waveProgress,
//                               {
//                                 width:
//                                   playingId === item.id && duration > 0
//                                     ? `${(position / duration) * 100}%`
//                                     : "0%",
//                               },
//                             ]}
//                           />
//                         </View>
//                         <View
//                           style={{
//                             flexDirection: "row",
//                             justifyContent: "space-between",
//                             marginTop: 4,
//                           }}
//                         >
//                           <Text style={styles.audioTime}>
//                             {formatTime(playingId === item.id ? position : 0)}
//                           </Text>

//                           <Text style={styles.audioTime}>
//                             {formatTime(duration)}
//                           </Text>
//                         </View>
//                       </View>
//                     </TouchableOpacity>
//                   )}

//                   {!["image", "video", "audio"].includes(
//                     item.attachment.type,
//                   ) && renderFileBox(item.attachment)}
//                 </>
//               )}
//               <View
//                 style={{
//                   flexDirection: "row",
//                   justifyContent: "flex-end",
//                   alignItems: "center",
//                 }}
//               >
//                 {item?.edited && (
//                   <Text
//                     numberOfLines={1}
//                     style={[
//                       styles.senderName,
//                       {
//                         fontSize: wp(2.4),
//                         fontFamily: "Poppins_400Regular",
//                         lineHeight: wp(6),
//                         marginRight: wp(1),
//                         color: isMe ? "#fff" : "#0000",
//                         fontStyle: "italic",
//                       },
//                     ]}
//                   >
//                     {"edited"}
//                   </Text>
//                 )}
//                 <Text
//                   style={[
//                     styles.time,
//                     {
//                       color: isMe ? "#fff" : "#222",
//                     },
//                   ]}
//                 >
//                   {item?.time}
//                 </Text>

//                 {isMe && (
//                   <View
//                     style={{
//                       flexDirection: "row",
//                       alignItems: "center",
//                       marginTop: 2,
//                     }}
//                   >
//                     {item?.readBy?.length > 0 ? (
//                       <Ionicons
//                         name="checkmark-done-outline"
//                         size={wp(4)}
//                         color="#fff"
//                         style={{ marginLeft: 4 }}
//                       />
//                     ) : (
//                       <Ionicons
//                         name="checkmark-outline"
//                         size={wp(4)}
//                         color={isMe ? "#fff" : "#fff"}
//                         style={{ marginLeft: 4 }}
//                       />
//                     )}
//                   </View>
//                 )}
//               </View>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </View>
//     </>
//   );
// };
// export default React.memo(ChatMessageItem);
// const styles = StyleSheet.create({
//   row: { marginVertical: hp(0.5) },
//   left: { alignItems: "flex-start" },
//   right: { alignItems: "flex-end" },

//   bubble: {
//     maxWidth: "75%",
//     padding: wp(2),
//     borderRadius: wp(2),
//   },

//   myBubble: {
//     backgroundColor: COLORS.primary + "99",
//   },
//   audioBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 10,
//     borderRadius: 20,
//     minWidth: wp(60),
//   },
//   waveContainer: {
//     height: 4,
//     backgroundColor: "#D8D8D8",
//     borderRadius: 2,
//     overflow: "hidden",
//   },
//   waveProgress: {
//     height: 4,
//     backgroundColor: COLORS.primary,
//     borderRadius: 2,
//   },

//   audioTime: {
//     fontSize: wp(2.5),
//     color: "#555",
//     fontFamily: "Poppins_400Regular",
//   },

//   theirBubble: {
//     backgroundColor: "#fff",
//   },

//   image: {
//     width: wp(25),
//     height: wp(25),
//     borderRadius: 6,
//   },

//   videoBox: {
//     width: wp(45),
//     height: wp(30),
//     backgroundColor: "#000",
//     justifyContent: "center",
//     alignItems: "center",
//     borderRadius: 10,
//   },

//   videoText: {
//     color: "#fff",
//     fontSize: wp(2.5),
//   },
//   fileBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F2F2F2",
//     padding: 12,
//     borderRadius: 12,
//     marginTop: 6,
//   },
//   fileName: {
//     color: "#222",
//     fontFamily: "Poppins_400Regular",
//     fontSize: wp(3),
//   },

//   fileSize: {
//     fontSize: wp(2.5),
//     color: "#777",
//     fontFamily: "Poppins_400Regular",
//   },
//   downloadBtn: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#2E86DE",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   audioBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#444",
//     padding: 10,
//     borderRadius: 12,
//   },
//   time: {
//     fontSize: wp(2.5),
//     marginTop: hp(0.3),
//     opacity: 0.6,
//     textAlign: "right",
//   },
//   swipeActionArea: {
//     justifyContent: "center",
//     alignItems: "center",
//     width: wp(25),
//   },

//   swipeHint: { fontWeight: "600" },
// });



import AsyncStorage from "@react-native-async-storage/async-storage";
import { Audio, ResizeMode, Video } from "expo-av";
import * as FileSystem from "expo-file-system/legacy";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, Keyboard, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import MediaViewerModal from "./MediaView";
const MEDIA_BASE = "https://billing.aingoldwallet.com";

const getMediaUri = (url, isLocal) => {
  if (!url) return null;
  if (isLocal || url.startsWith("file:") || url.startsWith("content:")) return url;
  if (url.startsWith("http")) return url;
  return `${MEDIA_BASE}/${url.replace(/^\/+/, "")}`;
};

const ChatMessageItem = ({
  item,
  selectionMode,
  selectedMessages,
  toggleSelectMessage,
  setSelectedMsg,
  setShowActionModal,
  setReplyTo,
  swipeRefs,
  messageInputRef,
  scrollToReplyMessage,
  PROFILE_ID,
  highlightedId,
  searchQuery,
  currentMatchId,
  getOriginalText,
  isOnline,
  chatAvatar,   // add
  myAvatar 
}) => {

  const isMe = item.sender == "me";
  //   if (isMe && !isUploading) {
  //   console.log("MESSAGE STATUS:", {
  //     messageId: item?.id,
  //     isOnline,
  //     readBy: item?.readBy,
  //   });
  // }
// console.log("TICK DEBUG:", {
//   messageId: item?.id,
//   isMe,
//   isOnline,
//   readBy: item?.readBy,
//   readByLength: item?.readBy?.length,
//   tickColor: item?.readBy?.length > 0 ? "#34B7F1" : "#A0A0A0",
// });
if (item.attachment?.type === "image") {
  console.log("ATTACHMENT:", JSON.stringify(item.attachment));
}
  const isDeleted =
    item?.deleted === true ||
    item?.deletedForEveryone === true ||
    item?.deletedForMe === true;
  // const isSelected = selectedMessages.find((m) => m.id === item.id);
  const isSelected = selectedMessages.some(
  (m) => String(m.id || m._id) === String(item.id || item._id)
);
  const { showToast } = useToast();
  const soundRef = useRef(null);
  const videoRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerUri, setViewerUri] = useState(null);
  const [viewerType, setViewerType] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({});
  const [expanded, setExpanded] = useState(false);

  // video inline-playback state (WhatsApp style: tap bubble to play in place)
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoStatus, setVideoStatus] = useState(null);

  const isUploading = item.status === "uploading";
  const uploadPct = Math.round((item.uploadProgress || 0) * 100);
  const renderHighlighted = (text, query, isCurrent) => {
  if (!query || !text) return text;
  const lower = text.toLowerCase();
  const parts = [];
  let start = 0;
  let idx = lower.indexOf(query, start);
  while (idx !== -1) {
    if (idx > start) parts.push({ t: text.slice(start, idx), hit: false });
    parts.push({ t: text.slice(idx, idx + query.length), hit: true });
    start = idx + query.length;
    idx = lower.indexOf(query, start);
  }
  if (start < text.length) parts.push({ t: text.slice(start), hit: false });

  return parts.map((p, i) =>
    p.hit ? (
      <Text
        key={i}
        style={{ backgroundColor: isCurrent ? "#FF9800" : "#FFE082", color: "#000" }}>
        {p.t}
      </Text>
    ) : (
      <Text key={i}>{p.t}</Text>
    ),
  );
};
const WAVE_BARS = 32;
const getWaveHeights = (seed = "") => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 100000;
  return Array.from({ length: WAVE_BARS }, () => {
    h = (h * 9301 + 49297) % 233280;
    return 0.25 + (h / 233280) * 0.75; // bar height between 25% and 100%
  });
};

const reactionEntries =
  !isDeleted && item?.reaction
    ? Object.entries(item.reaction).filter(([, users]) => users?.length > 0)
    : [];
  const downloadMedia = async (uri, type = "file", name = "", messageId) => {
    try {
      if (!uri) return;
      setDownloadProgress((prev) => ({ ...prev, [messageId]: 0 }));

      let fileName = name || uri.split("/").pop() || `${type}_${Date.now()}`;
      if (!fileName.includes(".")) {
        const ext =
          type === "image" ? ".jpg" : type === "video" ? ".mp4" : type === "audio" ? ".mp3" : ".bin";
        fileName += ext;
      }
      const cachePath = FileSystem.cacheDirectory + fileName;
      const result = await FileSystem.downloadAsync(uri, cachePath, {
        progressDivider: 1,
        progress: (data) => {
          const total = data.totalBytesExpectedToWrite;
          if (!total || total === 0) return;
          const progress = data.totalBytesWritten / total;
          setDownloadProgress((prev) => ({ ...prev, [messageId]: Math.min(Math.max(progress, 0), 1) }));
        },
      });
      let localUri = result.uri;
      let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");
      if (!directoryUri) {
        const permission =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (!permission.granted) return;
        directoryUri = permission.directoryUri;
        await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
      }
      const mime =
        type === "image"
          ? "image/jpeg"
          : type === "video"
            ? "video/mp4"
            : type === "audio"
              ? "audio/mpeg"
              : "application/octet-stream";
      const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(directoryUri, fileName, mime);
      const base64 = await FileSystem.readAsStringAsync(localUri, { encoding: FileSystem.EncodingType.Base64 });
      await FileSystem.StorageAccessFramework.writeAsStringAsync(fileUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      showToast?.("Downloaded successfully", "success");
    } catch (e) {
      console.log("DOWNLOAD ERROR:", e);
      showToast?.("Download failed", "error");
    } finally {
      setTimeout(() => {
        setDownloadProgress((prev) => ({ ...prev, [messageId]: null }));
      }, 500);
    }
  };

  useEffect(() => {
    return () => {
      if (soundRef.current) soundRef.current.unloadAsync();
      if (videoRef.current) videoRef.current.unloadAsync?.();
    };
  }, []);
 const waveHeights = useMemo(() => getWaveHeights(String(item.id)), [item.id]);

  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const playProgress =
  playingId === item.id && duration > 0 ? position / duration : 0;
  const formatTime = (millis = 0) => {
    const sec = Math.floor(millis / 1000);
    const min = Math.floor(sec / 60);
    return `${min}:${String(sec % 60).padStart(2, "0")}`;
  };

  const staticDurationMillis = item.attachment?.duration ? item.attachment.duration * 1000 : duration;
 
 useEffect(() => {
  if (item.attachment?.type !== "audio" || item.attachment?.duration || isUploading) return;
  (async () => {
    try {
      const { sound, status } = await Audio.Sound.createAsync(
        { uri: getMediaUri(item.attachment.url, item.attachment.isLocal) },
        { shouldPlay: false },
      );
      if (status.durationMillis) setDuration(status.durationMillis);
      await sound.unloadAsync();
    } catch (e) {}
  })();
}, [item.attachment?.url]);
  const handleAudioPress = async (uri, id) => {
    if (isUploading) return;
    try {
      if (playingId === id && soundRef.current) {
        const status = await soundRef.current.getStatusAsync();
        if (status.isPlaying) {
          await soundRef.current.pauseAsync();
          setPlayingId(null);
        } else {
          await soundRef.current.playAsync();
          setPlayingId(id);
        }
        return;
      }
      setLoadingId(id);
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      const { sound } = await Audio.Sound.createAsync(
        { uri: getMediaUri(uri, item.attachment?.isLocal) },
        { shouldPlay: true },
      );
      soundRef.current = sound;
      setLoadingId(null);
      setPlayingId(id);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        setPosition(status.positionMillis || 0);
        setDuration(status.durationMillis || 0);
        if (status.didJustFinish) {
          setPlayingId(null);
          setPosition(0);
        }
      });
    } catch (e) {
      console.log(e);
      setLoadingId(null);
    }
  };

  // tap the video bubble: first tap plays inline (like WhatsApp), tap again pauses
  const toggleInlineVideo = () => {
    if (isUploading) return;
    setVideoPlaying((prev) => !prev);
  };

  const openFullscreen = (uri, type) => {
    if (isUploading) return;
    setVideoPlaying(false);
    setViewerUri(uri);
    setViewerType(type);
    setViewerVisible(true);
  };

  const handleSwipeReply = () => {
    if (selectionMode || item?.deleted) return;
    setReplyTo(item);
    setTimeout(() => messageInputRef.current?.focus(), 100);
    swipeRefs.current.get(item.id)?.close();
  };

  const renderFileBox = (file) => {
    const messageId = item._id || item.id;
    const progress = downloadProgress?.[messageId];
    const isValidNumber = typeof progress === "number" && !isNaN(progress);
    const progressPercent = isValidNumber ? Math.round(progress * 100) : 0;

    return (
      <View style={styles.fileBox}>
        <Ionicons name="document-attach-outline" size={wp(6)} color="#555" />
        <View style={{ marginHorizontal: 10, flex: 1 }}>
          <Text numberOfLines={1} style={styles.fileName}>
            {file?.name || "Unknown file"}
          </Text>
          <Text style={styles.fileSize}>{file.size || "Unknown size"}</Text>
          {isValidNumber && progress >= 0 && progress < 1 && (
            <Text style={{ fontSize: wp(2.5), color: COLORS.primary, marginTop: 2 }}>
              {progress === 0 ? "Starting download..." : `Downloading... ${progressPercent}%`}
            </Text>
          )}
        </View>
        <TouchableOpacity
          disabled={downloading}
          onPress={() =>
            downloadMedia(getMediaUri(file.url, item.attachment?.isLocal), file.type, file.name, messageId)
          }
          style={[styles.downloadBtn, { backgroundColor: COLORS.primary }, downloading && { opacity: 0.8 }]}
        >
          {downloading ? (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={{ color: "#fff", fontSize: wp(2.5), marginTop: 2 }}>{progressPercent}%</Text>
            </View>
          ) : (
            <Ionicons name="download-outline" size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    );
  };
  const voiceAvatarUri = isMe ? myAvatar : chatAvatar;
const voiceAvatar = (
  <View style={styles.voiceAvatarWrap}>
    <Image
      source={voiceAvatarUri ? { uri: voiceAvatarUri } : require("../../assets/profile.png")}
      style={styles.voiceAvatar}
    />
    <View style={styles.voiceMic}>
      <Ionicons name="mic" size={wp(3)} color="#fff" />
    </View>
  </View>
);
const selectCircle =
  selectionMode && !isDeleted ? (
    <Ionicons
      name={isSelected ? "checkmark-circle" : "ellipse-outline"}
      size={wp(6)}
      color={COLORS.primary}
      style={{ marginHorizontal: wp(2) }}
    />
  ) : selectionMode ? (
    <View style={{ width: wp(10) }} />   // keeps deleted bubbles lined up
  ) : null;
//     return (
//     <>
//       <MediaViewerModal
//         visible={viewerVisible}
//         uri={viewerUri}
//         type={viewerType}
//         onClose={() => setViewerVisible(false)}
//       />
//       <Swipeable
//         ref={(ref) => {
//           if (ref) swipeRefs.current.set(item.id, ref);
//         }}
//         renderLeftActions={() => <View style={styles.swipeActionArea} />}
//         renderRightActions={undefined}
//         overshootLeft={false}
//         overshootRight={false}
//         friction={2}
//         leftThreshold={40}
//         enabled={!selectionMode && !isDeleted}
//         onSwipeableOpen={(direction) => {
//           if (direction === "left") handleSwipeReply();
//         }}
//       >
//         {/* <TouchableOpacity
//           disabled={isDeleted && !selectionMode}
//           style={{ flex: 1 }}
//           activeOpacity={0.9}
//           onPress={() => {
//             if (selectionMode) {
//               toggleSelectMessage(item);
//               return;
//             }
//             if (isDeleted) return;
//             setSelectedMsg(item);
//             setShowActionModal(true);
//           }}
//           onLongPress={() => {
//             if (selectionMode) return;
//             toggleSelectMessage(item);
//           }}
//         > */}
//         <TouchableOpacity
//   disabled={isDeleted && !selectionMode}
//   style={{ flex: 1 }}
//   activeOpacity={0.9}
//   delayLongPress={300}
//   onPress={() => {
//     // tap only works while selecting
//     if (selectionMode) toggleSelectMessage(item);
//   }}
//   onLongPress={() => {
//     console.log("LONG PRESS", item.id);
//     if (selectionMode) return;
//     if (isDeleted) return;
//     Keyboard.dismiss();
//     setSelectedMsg(item);
//     setShowActionModal(true);   // opens emoji bar + menu
//   }}
// >
//           <View
//             style={[
//               styles.rowWrap,
//               isSelected && { backgroundColor: COLORS.primary + "15", borderRadius: wp(2) },
//               highlightedId === item.id && { backgroundColor: COLORS.primary + "40", borderRadius: wp(2) },
//             ]}
//           >
//             {selectCircle}
//             <View style={[styles.row, { flex: 1 }, isMe ? styles.right : styles.left]}>
//               {/* <View style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}> */}
// <View
//   style={[
//     styles.bubble,
//     isMe ? styles.myBubble : styles.theirBubble,
//     reactionEntries.length > 0 && { marginBottom: wp(3.5) },
//   ]}
// ></View>
// {reactionEntries.length > 0 && (
//   <View
//     style={[
//       styles.reactionPill,
//       isMe ? { right: wp(2) } : { left: wp(2) },
//     ]}
//   >
//     {reactionEntries.map(([emoji, users]) => (
//       <View key={emoji} style={{ flexDirection: "row", alignItems: "center", marginHorizontal: 2 }}>
//         <Text style={{ fontSize: wp(3.4) }}>{emoji}</Text>
//         {users.length > 1 && (
//           <Text style={{ fontSize: wp(2.5), marginLeft: 2, color: "#555" }}>
//             {users.length}
//           </Text>
//         )}
//       </View>
//     ))}
//   </View>
// )}
//                 {/* ---- reply tag ---- */}
//                 {!!item?.replyTo && (item.replyTo.text || item.replyTo.attachment) && (
//                   <Pressable
//                     onPress={() => scrollToReplyMessage(item?.replyTo)}
//                     style={{
//                       flexDirection: "row",
//                       alignItems: "center",
//                       backgroundColor: "#E5F9FF",
//                       borderRadius: wp(2),
//                       borderLeftWidth: wp(0.5),
//                       borderColor: COLORS?.primary,
//                       paddingHorizontal: wp(2),
//                       padding: wp(1),
//                       marginBottom: 4,
//                       minWidth: wp(18),
//                     }}
//                   >
//                     {item.replyTo.attachment?.type === "image" && (
//                       <Image
//                         source={{ uri: getMediaUri(item.replyTo.attachment.url, item.replyTo.attachment.isLocal) }}
//                         style={{ width: wp(10), height: wp(10), borderRadius: 4, marginRight: wp(2) }}
//                       />
//                     )}
//                     <Text
//                       style={{ flexShrink: 1, fontFamily: "Poppins_400Regular", fontSize: wp(2.8), color: "#222" }}
//                       numberOfLines={2}
//                     >
//                       {getOriginalText?.(item.replyTo) ||
//                         item.replyTo.text ||
//                         (item.replyTo.attachment?.type === "image" && "📷 Photo") ||
//                         (item.replyTo.attachment?.type === "video" && "🎥 Video") ||
//                         (item.replyTo.attachment?.type === "audio" && "🎤 Voice message") ||
//                         item.replyTo.attachment?.name ||
//                         "📄 Document"}
//                     </Text>
//                   </Pressable>
//                 )}

//                 {/* ---- forwarded ---- */}
//                 {!!item?.forwardedFrom && (
//                   <Text
//                     numberOfLines={1}
//                     style={{ fontSize: wp(2.5), fontFamily: "Poppins_400Regular", color: isMe ? "#fff" : "#000" }}
//                   >
//                     {"↱ Forwarded"}
//                   </Text>
//                 )}

//                 {/* ---- pinned ---- */}
//                 {item?.pinnedBy?.length > 0 && (
//                   <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 2 }}>
//                     <Ionicons name="pin" size={wp(3)} color={isMe ? "rgba(255,255,255,0.8)" : COLORS.primary} />
//                     <Text
//                       style={{
//                         fontSize: wp(2.4),
//                         marginLeft: 3,
//                         color: isMe ? "rgba(255,255,255,0.8)" : COLORS.primary,
//                         fontFamily: "Poppins_400Regular",
//                       }}
//                     >
//                       Pinned
//                     </Text>
//                   </View>
//                 )}

//                 {/* ---- text / deleted ---- */}
//                 {isDeleted ? (
//                   <Text
//                     style={{
//                       color: isMe ? "#E8F0FF" : "#8A8A8A",
//                       fontStyle: "italic",
//                       fontSize: wp(2.9),
//                     }}
//                   >
//                     {item?.deletedForMe
//                       ? "You deleted this message for you"
//                       : item?.text || "This message was deleted"}
//                   </Text>
//                 ) : (
//                   !!item.text && (
//                     <Text
//                       numberOfLines={expanded ? undefined : 5}
//                       style={{ color: isMe ? "#fff" : "#222", fontFamily: "Poppins_400Regular", fontSize: wp(3.4) }}
//                     >
//                       {renderHighlighted(item.text, searchQuery, currentMatchId === item.id)}
//                     </Text>
//                   )
//                 )}

//                 {/* ---- attachments ---- */}
//                 {!!item.attachment && (
//                   <>
//                     {item.attachment.type === "image" && (
//                       <TouchableOpacity
//                         onPress={() =>
//                           openFullscreen(getMediaUri(item.attachment.url, item.attachment.isLocal), "image")
//                         }
//                       >
//                         <View>
//                           <Image
//                             source={{ uri: getMediaUri(item.attachment.url, item.attachment.isLocal) }}
//                             style={styles.image}
//                           />
//                           {isUploading && (
//                             <View style={styles.uploadOverlay}>
//                               <ActivityIndicator size="small" color="#fff" />
//                               <Text style={styles.uploadOverlayText}>{uploadPct}%</Text>
//                             </View>
//                           )}
//                         </View>
//                       </TouchableOpacity>
//                     )}

//                     {item.attachment.type === "video" && (
//                       <Pressable
//                         style={styles.videoBox}
//                         onPress={(e) => {
//                           e.stopPropagation();
//                           toggleInlineVideo();
//                         }}
//                         onLongPress={(e) => {
//                           e.stopPropagation();
//                           openFullscreen(getMediaUri(item.attachment.url, item.attachment.isLocal), "video");
//                         }}
//                       >
//                         <Video
//                           ref={videoRef}
//                           source={{ uri: getMediaUri(item.attachment.url, item.attachment.isLocal) }}
//                           style={StyleSheet.absoluteFillObject}
//                           resizeMode={ResizeMode.COVER}
//                           shouldPlay={videoPlaying && !isUploading}
//                           isLooping={false}
//                           isMuted={videoMuted}
//                           useNativeControls={false}
//                           onPlaybackStatusUpdate={(status) => {
//                             setVideoStatus(status);
//                             if (status.didJustFinish) setVideoPlaying(false);
//                           }}
//                         />
//                         {isUploading ? (
//                           <View style={styles.uploadOverlay}>
//                             <ActivityIndicator size="small" color="#fff" />
//                             <Text style={styles.uploadOverlayText}>{uploadPct}%</Text>
//                           </View>
//                         ) : !videoPlaying ? (
//                           <View style={styles.videoPlayOverlay}>
//                             <Ionicons name="play-circle" size={wp(10)} color="#fff" />
//                           </View>
//                         ) : null}

//                         {!isUploading && videoPlaying && (
//                           <TouchableOpacity
//                             style={styles.videoMuteBtn}
//                             onPress={(e) => {
//                               e.stopPropagation();
//                               setVideoMuted((m) => !m);
//                             }}
//                           >
//                             <Ionicons name={videoMuted ? "volume-mute" : "volume-high"} size={16} color="#fff" />
//                           </TouchableOpacity>
//                         )}

//                         {!isUploading && !videoPlaying && (
//                           <View style={styles.videoDurationBadge}>
//                             <Text style={styles.videoDurationText}>
//                               {videoStatus?.durationMillis
//                                 ? formatTime(videoStatus.durationMillis)
//                                 : item.attachment.duration
//                                   ? formatTime(item.attachment.duration * 1000)
//                                   : ""}
//                             </Text>
//                           </View>
//                         )}
//                       </Pressable>
//                     )}

//                     {item.attachment.type === "audio" && (
//                       <View style={[styles.audioBox, { opacity: isUploading ? 0.6 : 1 }]}>
//                         {!isMe && voiceAvatar}
//                         <TouchableOpacity
//                           disabled={isUploading}
//                           onPress={() => handleAudioPress(item.attachment.url, item.id)}
//                           style={styles.voicePlayBtn}
//                         >
//                           {isUploading || loadingId === item.id ? (
//                             <ActivityIndicator size="small" color={isMe ? "#fff" : COLORS.primary} />
//                           ) : (
//                             <Ionicons
//                               name={playingId === item.id ? "pause" : "play"}
//                               size={wp(7)}
//                               color={isMe ? "#fff" : COLORS.primary}
//                             />
//                           )}
//                         </TouchableOpacity>

//                         <View style={{ flex: 1, marginHorizontal: wp(1) }}>
//                           <View style={styles.waveRow}>
//                             {waveHeights.map((h, i) => (
//                               <View
//                                 key={i}
//                                 style={[
//                                   styles.waveBar,
//                                   {
//                                     height: wp(7) * h,
//                                     backgroundColor:
//                                       i / WAVE_BARS < playProgress
//                                         ? isMe ? "#fff" : COLORS.primary
//                                         : isMe ? "rgba(255,255,255,0.5)" : "#C9CBD3",
//                                   },
//                                 ]}
//                               />
//                             ))}
//                           </View>
//                           <Text style={[styles.audioTime, { color: isMe ? "#fff" : "#666" }]}>
//                             {isUploading
//                               ? `${uploadPct}%`
//                               : playingId === item.id
//                                 ? formatTime(position)
//                                 : formatTime(staticDurationMillis)}
//                           </Text>
//                         </View>
//                         {isMe && voiceAvatar}
//                       </View>
//                     )}

//                     {!["image", "video", "audio"].includes(item.attachment.type) &&
//                       renderFileBox(item.attachment)}
//                   </>
//                 )}

//                 {/* ---- reactions ---- */}
//                 {/* {!!item?.reaction && !isDeleted && (
//                   <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}>
//                     {Object.entries(item.reaction)
//                       .filter(([, users]) => users?.length > 0)
//                       .map(([emoji, users]) => {
//                         const reactedByMe = users.includes(PROFILE_ID);
//                         return (
//                           <View
//                             key={emoji}
//                             style={{
//                               flexDirection: "row",
//                               alignItems: "center",
//                               backgroundColor: reactedByMe
//                                 ? COLORS.primary + "22"
//                                 : isMe ? "rgba(255,255,255,0.25)" : "#f0f0f0",
//                               borderRadius: wp(3),
//                               paddingHorizontal: wp(1.5),
//                               paddingVertical: 2,
//                               marginRight: 4,
//                               marginTop: 2,
//                             }}
//                           >
//                             <Text style={{ fontSize: wp(3) }}>{emoji}</Text>
//                             {users.length > 1 && (
//                               <Text style={{ fontSize: wp(2.3), marginLeft: 2, color: isMe ? "#fff" : "#555" }}>
//                                 {users.length}
//                               </Text>
//                             )}
//                           </View>
//                         );
//                       })}
//                   </View>
//                 )} */}

//                 {/* ---- time + edited + ticks ---- */}
//                 <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center" }}>
//                   {!!item?.edited && (
//                     <Text
//                       numberOfLines={1}
//                       style={{
//                         fontSize: wp(2.4),
//                         fontFamily: "Poppins_400Regular",
//                         marginRight: wp(1),
//                         color: isMe ? "#fff" : "#222",
//                         fontStyle: "italic",
//                       }}
//                     >
//                       edited
//                     </Text>
//                   )}

//                   {isUploading ? (
//                     <Ionicons name="time-outline" size={wp(3.5)} color={isMe ? "#fff" : "#222"} style={{ marginRight: 4 }} />
//                   ) : item.status === "failed" ? (
//                     <Ionicons name="alert-circle" size={wp(3.5)} color="#e74c3c" style={{ marginRight: 4 }} />
//                   ) : null}

//                   <Text style={[styles.time, { color: isMe ? "#fff" : "#222" }]}>{item?.time}</Text>

//                   {isMe && !isUploading && !isDeleted && (() => {
//                     const readByOther = (item?.readBy || []).some((r) => {
//                       const id = typeof r === "object" ? (r?.userId ?? r?._id ?? r?.id) : r;
//                       return id && String(id) !== String(PROFILE_ID);
//                     });
//                     return (
//                       <Ionicons
//                         name={readByOther || isOnline ? "checkmark-done" : "checkmark"}
//                         size={wp(4)}
//                         color={readByOther ? "#00E5FF" : "#D0D0D0"}
//                         style={{ marginLeft: 4 }}
//                       />
//                     );
//                   })()}
//                 </View>
//               </View>
//             </View>
          
//         </TouchableOpacity>
//       </Swipeable>
//     </>
//   );
  return (
    <>
      <MediaViewerModal
        visible={viewerVisible}
        uri={viewerUri}
        type={viewerType}
        onClose={() => setViewerVisible(false)}
      />
      <Swipeable
        ref={(ref) => {
          if (ref) swipeRefs.current.set(item.id, ref);
        }}
        renderLeftActions={() => <View style={styles.swipeActionArea} />}
        renderRightActions={undefined}
        overshootLeft={false}
        overshootRight={false}
        friction={2}
        leftThreshold={40}
        enabled={!selectionMode && !isDeleted}
        onSwipeableOpen={(direction) => {
          if (direction === "left") handleSwipeReply();
        }}
      >
        <TouchableOpacity
          disabled={isDeleted && !selectionMode}
          style={{ flex: 1 }}
          activeOpacity={0.9}
          delayLongPress={300}
          onPress={() => {
            if (selectionMode) toggleSelectMessage(item);
          }}
          onLongPress={() => {
            if (selectionMode) return;
            if (isDeleted) return;
            Keyboard.dismiss();
            setSelectedMsg(item);
            setShowActionModal(true);
          }}
        >
          <View
            style={[
              styles.rowWrap,
              isSelected && { backgroundColor: COLORS.primary + "15", borderRadius: wp(2) },
              highlightedId === item.id && { backgroundColor: COLORS.primary + "40", borderRadius: wp(2) },
            ]}
          >
            {selectCircle}
            <View style={[styles.row, { flex: 1 }, isMe ? styles.right : styles.left]}>
              <View
                style={[
                  styles.bubble,
                  isMe ? styles.myBubble : styles.theirBubble,
                  reactionEntries.length > 0 && { marginBottom: wp(3.5) },
                ]}
              >
                {!!item?.replyTo && (item.replyTo.text || item.replyTo.attachment) && (
                  <Pressable
                    onPress={() => scrollToReplyMessage(item?.replyTo)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: "#E5F9FF",
                      borderRadius: wp(2),
                      borderLeftWidth: wp(0.5),
                      borderColor: COLORS?.primary,
                      paddingHorizontal: wp(2),
                      padding: wp(1),
                      marginBottom: 4,
                      minWidth: wp(18),
                    }}
                  >
                    {item.replyTo.attachment?.type === "image" && (
                      <Image
                        source={{ uri: getMediaUri(item.replyTo.attachment.url, item.replyTo.attachment.isLocal) }}
                        style={{ width: wp(10), height: wp(10), borderRadius: 4, marginRight: wp(2) }}
                      />
                    )}
                    <Text
                      style={{ flexShrink: 1, fontFamily: "Poppins_400Regular", fontSize: wp(2.8), color: "#222" }}
                      numberOfLines={2}
                    >
                      {getOriginalText?.(item.replyTo) ||
                        item.replyTo.text ||
                        (item.replyTo.attachment?.type === "image" && "📷 Photo") ||
                        (item.replyTo.attachment?.type === "video" && "🎥 Video") ||
                        (item.replyTo.attachment?.type === "audio" && "🎤 Voice message") ||
                        item.replyTo.attachment?.name ||
                        "📄 Document"}
                    </Text>
                  </Pressable>
                )}

                {!!item?.forwardedFrom && (
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: wp(2.5), fontFamily: "Poppins_400Regular", color: isMe ? "#fff" : "#000" }}
                  >
                    {"↱ Forwarded"}
                  </Text>
                )}

                {item?.pinnedBy?.length > 0 && (
                  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 2 }}>
                    <Ionicons name="pin" size={wp(3)} color={isMe ? "rgba(255,255,255,0.8)" : COLORS.primary} />
                    <Text
                      style={{
                        fontSize: wp(2.4),
                        marginLeft: 3,
                        color: isMe ? "rgba(255,255,255,0.8)" : COLORS.primary,
                        fontFamily: "Poppins_400Regular",
                      }}
                    >
                      Pinned
                    </Text>
                  </View>
                )}

                {isDeleted ? (
                  <Text style={{ color: isMe ? "#E8F0FF" : "#8A8A8A", fontStyle: "italic", fontSize: wp(2.9) }}>
                    {item?.deletedForMe
                      ? "You deleted this message for you"
                      : item?.text || "This message was deleted"}
                  </Text>
                ) : (
                  !!item.text && (
                    <Text
                      numberOfLines={expanded ? undefined : 5}
                      style={{ color: isMe ? "#fff" : "#222", fontFamily: "Poppins_400Regular", fontSize: wp(3.4) }}
                    >
                      {renderHighlighted(item.text, searchQuery, currentMatchId === item.id)}
                    </Text>
                  )
                )}

                {!!item.attachment && (
                  <>
                    {item.attachment.type === "image" && (
                      <TouchableOpacity
                        onPress={() =>
                          openFullscreen(getMediaUri(item.attachment.url, item.attachment.isLocal), "image")
                        }
                      >
                        <View>
                          <Image
                            source={{ uri: getMediaUri(item.attachment.url, item.attachment.isLocal) }}
                            style={styles.image}
                          />
                          {isUploading && (
                            <View style={styles.uploadOverlay}>
                              <ActivityIndicator size="small" color="#fff" />
                              <Text style={styles.uploadOverlayText}>{uploadPct}%</Text>
                            </View>
                          )}
                        </View>
                      </TouchableOpacity>
                    )}

                    {item.attachment.type === "video" && (
                      <Pressable
                        style={styles.videoBox}
                        onPress={(e) => {
                          e.stopPropagation();
                          toggleInlineVideo();
                        }}
                        onLongPress={(e) => {
                          e.stopPropagation();
                          openFullscreen(getMediaUri(item.attachment.url, item.attachment.isLocal), "video");
                        }}
                      >
                        <Video
                          ref={videoRef}
                          source={{ uri: getMediaUri(item.attachment.url, item.attachment.isLocal) }}
                          style={StyleSheet.absoluteFillObject}
                          resizeMode={ResizeMode.COVER}
                          shouldPlay={videoPlaying && !isUploading}
                          isLooping={false}
                          isMuted={videoMuted}
                          useNativeControls={false}
                          onPlaybackStatusUpdate={(status) => {
                            setVideoStatus(status);
                            if (status.didJustFinish) setVideoPlaying(false);
                          }}
                        />
                        {isUploading ? (
                          <View style={styles.uploadOverlay}>
                            <ActivityIndicator size="small" color="#fff" />
                            <Text style={styles.uploadOverlayText}>{uploadPct}%</Text>
                          </View>
                        ) : !videoPlaying ? (
                          <View style={styles.videoPlayOverlay}>
                            <Ionicons name="play-circle" size={wp(10)} color="#fff" />
                          </View>
                        ) : null}

                        {!isUploading && videoPlaying && (
                          <TouchableOpacity
                            style={styles.videoMuteBtn}
                            onPress={(e) => {
                              e.stopPropagation();
                              setVideoMuted((m) => !m);
                            }}
                          >
                            <Ionicons name={videoMuted ? "volume-mute" : "volume-high"} size={16} color="#fff" />
                          </TouchableOpacity>
                        )}

                        {!isUploading && !videoPlaying && (
                          <View style={styles.videoDurationBadge}>
                            <Text style={styles.videoDurationText}>
                              {videoStatus?.durationMillis
                                ? formatTime(videoStatus.durationMillis)
                                : item.attachment.duration
                                  ? formatTime(item.attachment.duration * 1000)
                                  : ""}
                            </Text>
                          </View>
                        )}
                      </Pressable>
                    )}

                    {item.attachment.type === "audio" && (
                      <View style={[styles.audioBox, { opacity: isUploading ? 0.6 : 1 }]}>
                        {!isMe && voiceAvatar}
                        <TouchableOpacity
                          disabled={isUploading}
                          onPress={() => handleAudioPress(item.attachment.url, item.id)}
                          style={styles.voicePlayBtn}
                        >
                          {isUploading || loadingId === item.id ? (
                            <ActivityIndicator size="small" color={isMe ? "#fff" : COLORS.primary} />
                          ) : (
                            <Ionicons
                              name={playingId === item.id ? "pause" : "play"}
                              size={wp(7)}
                              color={isMe ? "#fff" : COLORS.primary}
                            />
                          )}
                        </TouchableOpacity>

                        <View style={{ flex: 1, marginHorizontal: wp(1) }}>
                          <View style={styles.waveRow}>
                            {waveHeights.map((h, i) => (
                              <View
                                key={i}
                                style={[
                                  styles.waveBar,
                                  {
                                    height: wp(7) * h,
                                    backgroundColor:
                                      i / WAVE_BARS < playProgress
                                        ? isMe ? "#fff" : COLORS.primary
                                        : isMe ? "rgba(255,255,255,0.5)" : "#C9CBD3",
                                  },
                                ]}
                              />
                            ))}
                          </View>
                          <Text style={[styles.audioTime, { color: isMe ? "#fff" : "#666" }]}>
                            {isUploading
                              ? `${uploadPct}%`
                              : playingId === item.id
                                ? formatTime(position)
                                : formatTime(staticDurationMillis)}
                          </Text>
                        </View>
                        {isMe && voiceAvatar}
                      </View>
                    )}

                    {!["image", "video", "audio"].includes(item.attachment.type) &&
                      renderFileBox(item.attachment)}
                  </>
                )}

                <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center" }}>
                  {!!item?.edited && (
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: wp(2.4),
                        fontFamily: "Poppins_400Regular",
                        marginRight: wp(1),
                        color: isMe ? "#fff" : "#222",
                        fontStyle: "italic",
                      }}
                    >
                      edited
                    </Text>
                  )}

                  {isUploading ? (
                    <Ionicons name="time-outline" size={wp(3.5)} color={isMe ? "#fff" : "#222"} style={{ marginRight: 4 }} />
                  ) : item.status === "failed" ? (
                    <Ionicons name="alert-circle" size={wp(3.5)} color="#e74c3c" style={{ marginRight: 4 }} />
                  ) : null}

                  <Text style={[styles.time, { color: isMe ? "#fff" : "#222" }]}>{item?.time}</Text>

                  {isMe && !isUploading && !isDeleted && (() => {
                    const readByOther = (item?.readBy || []).some((r) => {
                      const id = typeof r === "object" ? (r?.userId ?? r?._id ?? r?.id) : r;
                      return id && String(id) !== String(PROFILE_ID);
                    });
                    return (
                      <Ionicons
                        name={readByOther || isOnline ? "checkmark-done" : "checkmark"}
                        size={wp(4)}
                        color={readByOther ? "#00E5FF" : "#D0D0D0"}
                        style={{ marginLeft: 4 }}
                      />
                    );
                  })()}
                </View>

                {reactionEntries.length > 0 && (
                  <View style={[styles.reactionPill, isMe ? { right: wp(2) } : { left: wp(2) }]}>
                    {reactionEntries.map(([emoji, users]) => (
                      <View key={emoji} style={{ flexDirection: "row", alignItems: "center", marginHorizontal: 2 }}>
                        <Text style={{ fontSize: wp(3.4) }}>{emoji}</Text>
                        {users.length > 1 && (
                          <Text style={{ fontSize: wp(2.5), marginLeft: 2, color: "#555" }}>{users.length}</Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Swipeable>
    </>
  );
};

export default React.memo(ChatMessageItem);
const styles = StyleSheet.create({
  row: { marginVertical: hp(0.5) },
  left: { alignItems: "flex-start" },
  right: { alignItems: "flex-end" },
  bubble: { maxWidth: "75%", padding: wp(2), borderRadius: wp(2) },
  myBubble: { backgroundColor: COLORS.primary + "99" },
  theirBubble: { backgroundColor: "#fff" },
  image: { width: wp(25), height: wp(25), borderRadius: 6 },
  videoBox: {
    width: wp(45),
    height: wp(30),
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    overflow: "hidden",
  },
  videoPlayOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  bubble: {
  maxWidth: "75%",
  paddingHorizontal: wp(2.5),
  paddingVertical: wp(1.5),
  borderRadius: wp(3),
  elevation: 1,
},
myBubble: { backgroundColor: COLORS.primary, borderTopRightRadius: 0 },
theirBubble: {
  backgroundColor: "#fff",
  borderTopLeftRadius: 0,
  borderWidth: 0.5,
  borderColor: "#e5e5e5",
},
image: { width: wp(50), height: wp(50), borderRadius: wp(2), marginTop: 2 },
  videoMuteBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 12,
    padding: 5,
  },
  reactionPill: {
  position: "absolute",
  bottom: -wp(3.5),
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#fff",
  borderRadius: wp(4),
  paddingHorizontal: wp(1.5),
  paddingVertical: 1,
  borderWidth: 0.5,
  borderColor: "#e0e0e0",
  elevation: 2,
},
  videoDurationBadge: {
    position: "absolute",
    bottom: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  videoDurationText: { color: "#fff", fontSize: wp(2.3) },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 6,
  },
  uploadOverlayText: { color: "#fff", fontSize: wp(2.8), marginTop: 4, fontWeight: "600" },
  fileBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F2",
    padding: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  fileName: { color: "#222", fontFamily: "Poppins_400Regular", fontSize: wp(3) },
  fileSize: { fontSize: wp(2.5), color: "#777", fontFamily: "Poppins_400Regular" },
  downloadBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2E86DE",
    justifyContent: "center",
    alignItems: "center",
  },
  audioBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: wp(2),
    borderRadius: wp(6),
    minWidth: wp(58),
  },
  swipeActionArea: {
    width: wp(10),
    backgroundColor: "transparent",
  },
  audioPlayBtn: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  waveContainer: {
    height: 3,
    backgroundColor: "#00000022",
    borderRadius: 2,
    overflow: "visible",
    justifyContent: "center",
  },
  waveProgress: {
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  waveDot: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginLeft: -5,
  },
  audioTime: {
    fontSize: wp(2.6),
    color: "#666",
    fontFamily: "Poppins_400Regular",
  },
  time: { fontSize: wp(2.5), marginTop: hp(0.3), opacity: 0.6, textAlign: "right" },
  swipeActionArea: { justifyContent: "center", alignItems: "center", width: wp(25) },
  swipeHint: { fontWeight: "600" },
  rowWrap: {
  flexDirection: "row",
  alignItems: "center",
  marginVertical: hp(0.5),
},
audioBox: {
  flexDirection: "row",
  alignItems: "center",
  
  padding: wp(2),
  borderRadius: wp(4),
  minWidth: wp(58),
},
waveRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  height: wp(7),
},
waveBar: { width: wp(0.7), borderRadius: wp(0.4) },
voicePlayBtn: { width: wp(9), alignItems: "center", justifyContent: "center" },
voiceAvatarWrap: { width: wp(11), height: wp(11) },
voiceAvatar: { width: wp(11), height: wp(11), borderRadius: wp(5.5) },
voiceMic: {
  position: "absolute",
  bottom: -2,
  right: -2,
  width: wp(4.5),
  height: wp(4.5),
  borderRadius: wp(2.25),
  backgroundColor: "#25D366",
  justifyContent: "center",
  alignItems: "center",
},
});