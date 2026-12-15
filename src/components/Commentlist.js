// import { Ionicons } from "@expo/vector-icons";
// import { Audio, Video } from "expo-av";
// import { useEffect, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import {
//   ActivityIndicator, Animated, FlatList, Image, ImageBackground, Linking, Modal, Pressable,
//   ScrollView, StyleSheet, Text, View
// } from "react-native";
// import { useSelector } from "react-redux";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import TaskCard from "./TaskCard";

// export default function CommentList({
//   comments,
//   loading, ticketDetails, task, flatListRef,
//   openImageViewer,
//   loadData, openVideoViewer, statusList,
//   onEditComment,     // (comment) => void
//   onDeleteComment,   // (comment) => void
// }) {
//   const { t } = useTranslation();
//   const soundRef = useRef(null);
//   const [playingId, setPlayingId] = useState(null);
//   const [loadingId, setLoadingId] = useState(null);
//   const [actionItem, setActionItem] = useState(null);   // message being edited/deleted
// const [confirmDelete, setConfirmDelete] = useState(false);

// const closeActions = () => {
//   setActionItem(null);
//   setConfirmDelete(false);
// };


//   useEffect(() => {
//     return () => {
//       if (soundRef.current) {
//         soundRef.current.unloadAsync();
//       }
//     };
//   }, []);

//   const siteDetails = useSelector(
//     (state) => state.auth?.siteDetails?.data?.[0]
//   );

//   const handleAudioPress = async (uri, id) => {
//     try {
//       if (playingId === id && soundRef.current) {
//         await soundRef.current.pauseAsync();
//         setPlayingId(null);
//         return;
//       }
//       setLoadingId(id);
//       if (soundRef.current) {
//         await soundRef.current.unloadAsync();
//         soundRef.current = null;
//       }
//       const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
//       soundRef.current = sound;
//       setPlayingId(id);
//       setLoadingId(null);
//       sound.setOnPlaybackStatusUpdate((status) => {
//         if (status.didJustFinish) setPlayingId(null);
//       });
//     } catch (err) {
//       console.log("Audio play error:", err);
//       setLoadingId(null);
//       setPlayingId(null);
//     }
//   };

//   const openDocument = async (url) => {
//     if (!url) return;
//     try {
//       await Linking.openURL(url);
//     } catch (err) {
//       console.log("Open document error:", err);
//     }
//   };

//   /* ---------- Edit / Delete menu (long press on own message) ---------- */
// const showActions = (item) => {
//   setConfirmDelete(false);
//   setActionItem(item);
// };

//   const renderComment = ({ item }) => {
//     const isLeft = item.position === "left";
//     const commentId = item.id ?? item.created;
//     const imageList = Array.isArray(item.images) ? item.images : [];
//     const docList = Array.isArray(item.documents) ? item.documents : [];

//     return (
//       <>
//         <View style={styles.commentRow}>
//           <Pressable
//             onLongPress={() => {
//               // menu only on my own messages (right side)
//               if (!isLeft) showActions(item);
//             }}
//             delayLongPress={350}
//             style={[
//               styles.commentBubble,
//               isLeft ? styles.leftBubble : styles.rightBubble,
//             ]}
//           >
//             {/* Header */}
//             <View style={styles.headerRow}>
//               <View style={styles.userRow}>
//                 <CommentAvatar uri={item.user_photo} name={item.user_name} />
//                 <View style={styles.userTextContainer}>
//                   <View
//                     style={{
//                       flexDirection: "row",
//                       maxWidth: wp(70),
//                       justifyContent: "space-between",
//                     }}
//                   >
//                     <Text
//                       numberOfLines={1}
//                       style={[styles.userName, { maxWidth: wp(50) }]}
//                     >
//                       {`${item.user_name || ""}`}
//                     </Text>
//                     {!!item.employee_id && (
//                       <Text style={{ fontSize: wp(3.5), color: "#444" }}>
//                         {` (${item.employee_id})`}
//                       </Text>
//                     )}
//                   </View>

//                   <Text numberOfLines={1} style={styles.userSubText}>
//                     {item?.phone_number ? item.phone_number : t("no_phone")}
//                   </Text>
//                 </View>
//               </View>
//             </View>

//             {!!item.description && (
//               <Text style={styles.commentText}>{item.description}</Text>
//             )}

//             {(imageList.length > 0 || !!item.video) && (
//               <ScrollView
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 style={{ marginVertical: hp(0.5) }}
//               >
//                 {imageList.map((uri, idx) => (
//                   <Pressable key={idx} onPress={() => openImageViewer(uri)}>
//                     <Image source={{ uri }} style={styles.mediaItem} />
//                   </Pressable>
//                 ))}

//                 {!!item.video && (
//                   <Pressable onPress={() => openVideoViewer(item.video)}>
//                     <View style={styles.mediaItem}>
//                       <Video
//                         source={{ uri: item.video }}
//                         style={StyleSheet.absoluteFill}
//                         resizeMode="cover"
//                         shouldPlay={false}
//                         useNativeControls={false}
//                       />
//                       <View style={styles.playButtonOverlay}>
//                         <Ionicons name="play" size={wp(6)} color="#fff" />
//                       </View>
//                     </View>
//                   </Pressable>
//                 )}
//               </ScrollView>
//             )}

//             {/* Documents */}
//             {docList.map((doc, idx) => (
//               <Pressable
//                 key={idx}
//                 style={styles.docRow}
//                 onPress={() => openDocument(doc.url)}
//               >
//                 <Ionicons name="document-text-outline" size={wp(6)} color={COLORS.primary} />
//                 <Text numberOfLines={1} style={styles.docName}>
//                   {doc.name || "Document"}
//                 </Text>
//                 <Ionicons name="download-outline" size={wp(5)} color={COLORS.primary} />
//               </Pressable>
//             ))}

//             {!!item.audio && (
//               <AudioPlayerButton
//                 uri={item.audio}
//                 id={commentId}
//                 isPlaying={playingId === commentId}
//                 isLoading={loadingId === commentId}
//                 onPress={handleAudioPress}
//                 aName={item.audio_name}
//               />
//             )}

//             <Text style={styles.dateText}>
//               {item.is_edited ? `${t("edited") || "edited"} · ` : ""}
//               {item.created}
//             </Text>
//           </Pressable>
//         </View>

//         {item?.updated_info > 0 && !!item?.description ? (
//           <View style={styles.updateWrapper}>
//             <View style={styles.updateLine} />
//             <View style={styles.updateContent}>
//               <Text numberOfLines={3} style={styles.updateMessage}>
//                 {`${item.description}`}
//               </Text>
//               <Text style={styles.updateTime}>{item.created}</Text>
//             </View>
//             <View style={styles.updateLine} />
//           </View>
//         ) : null}
//       </>
//     );
//   };

//   const renderHeader = () => (
//     <View style={{ paddingBottom: hp(2) }}>
//       {loading ? (
//         <View style={styles.skeletonContainer}>
//           <View style={styles.skeletonTitle} />
//           <View style={styles.skeletonSubTitle} />
//         </View>
//       ) : task ? (
//         <TaskCard task={ticketDetails} loadData={loadData} statusList={statusList} />
//       ) : null}
//     </View>
//   );

//   return (
//     <ImageBackground
//       source={{ uri: siteDetails?.chatbg }}
//       style={{ flex: 1 }}
//       resizeMode="cover"
//     >
//       <FlatList
//         ref={flatListRef}
//         data={comments}
//         renderItem={renderComment}
//         keyExtractor={(item, index) =>
//           item.id?.toString() || index.toString()
//         }
//         ListHeaderComponent={renderHeader}
//         keyboardShouldPersistTaps="handled"
//         contentContainerStyle={{
//           paddingHorizontal: wp(3),
//           paddingBottom: hp(5),
//         }}
//         refreshing={!!loading}
//         onRefresh={loadData}
//         ListEmptyComponent={() =>
//           !loading ? (
//             <View style={{ marginTop: hp(5), alignItems: "center" }}>
//               <Text
//                 style={{
//                   fontFamily: "Poppins_600SemiBold",
//                   color: "#ec6161",
//                   fontSize: wp(5),
//                   textAlign: "center",
//                   letterSpacing: 0.5,
//                   includeFontPadding: false,
//                 }}
//               >
//                 {t("no_comments")}
//               </Text>
//             </View>
//           ) : null
//         }
//       />
//       <Modal
//   visible={!!actionItem}
//   transparent
//   animationType="fade"
//   statusBarTranslucent
//   onRequestClose={closeActions}
// >
//   <Pressable style={styles.actionOverlay} onPress={closeActions}>
//     <Pressable style={styles.actionBox} onPress={() => {}}>
//       {!confirmDelete ? (
//         <>
//           <Text style={styles.actionTitle}>Message</Text>

//           {!!actionItem?.description && (
//             <Pressable
//               style={styles.actionBtn}
//              onPress={() => {
//   const item = actionItem;
//   console.log("EDIT PRESSED:", item?.id, item?.description, typeof onEditComment);
//   closeActions();
//   onEditComment && onEditComment(item);
// }}
//             >
//               <Ionicons name="create-outline" size={wp(5)} color={COLORS.primary} />
//               <Text style={styles.actionText}>Edit</Text>
//             </Pressable>
//           )}

//           <Pressable style={styles.actionBtn} onPress={() => setConfirmDelete(true)}>
//             <Ionicons name="trash-outline" size={wp(5)} color="#d93025" />
//             <Text style={[styles.actionText, { color: "#d93025" }]}>Delete</Text>
//           </Pressable>

//           <Pressable style={styles.actionBtn} onPress={closeActions}>
//             <Ionicons name="close-outline" size={wp(5)} color="#555" />
//             <Text style={styles.actionText}>Cancel</Text>
//           </Pressable>
//         </>
//       ) : (
//         <>
//           <Text style={styles.actionTitle}>Delete message?</Text>
//           <Text style={styles.actionSub}>This message will be removed.</Text>

//           <View style={styles.confirmRow}>
//             <Pressable
//               style={[styles.confirmBtn, { backgroundColor: "#eee" }]}
//               onPress={closeActions}
//             >
//               <Text style={styles.actionText}>Cancel</Text>
//             </Pressable>
//             <Pressable
//               style={[styles.confirmBtn, { backgroundColor: "#d93025" }]}
//               onPress={() => {
//                 const item = actionItem;
//                 closeActions();
//                 onDeleteComment && onDeleteComment(item);
//               }}
//             >
//               <Text style={[styles.actionText, { color: "#fff" }]}>Delete</Text>
//             </Pressable>
//           </View>
//         </>
//       )}
//     </Pressable>
//   </Pressable>
// </Modal>
//     </ImageBackground>
//   );
// }

// /* ---------------- AVATAR (image, or initials if it fails) ---------------- */
// function CommentAvatar({ uri, name }) {
//   const [failed, setFailed] = useState(false);

//   const initials = (name || "")
//     .trim()
//     .split(/\s+/)
//     .slice(0, 2)
//     .map((w) => w[0]?.toUpperCase())
//     .join("");

//   if (uri && !failed) {
//     return (
//       <Image
//         source={{ uri }}
//         style={styles.avatar}
//         onError={() => setFailed(true)}
//       />
//     );
//   }

//   return (
//     <View style={[styles.avatar, styles.avatarPlaceholder]}>
//       {initials ? (
//         <Text
//           style={{
//             fontFamily: "Poppins_600SemiBold",
//             fontSize: wp(3.5),
//             color: COLORS.primary,
//           }}
//         >
//           {initials}
//         </Text>
//       ) : (
//         <Ionicons name="person" size={wp(5)} color={COLORS.primary} />
//       )}
//     </View>
//   );
// }

// /* ---------------- AUDIO PLAYER ---------------- */
// function AudioPlayerButton({ uri, id, isPlaying, isLoading, onPress, aName }) {
//   const scaleAnim = useRef(new Animated.Value(1)).current;
//   const animationRef = useRef(null);

//   useEffect(() => {
//     if (isPlaying) {
//       animationRef.current = Animated.loop(
//         Animated.sequence([
//           Animated.timing(scaleAnim, { toValue: 1.15, duration: 500, useNativeDriver: true }),
//           Animated.timing(scaleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
//         ])
//       );
//       animationRef.current.start();
//     } else {
//       if (animationRef.current) {
//         animationRef.current.stop();
//         animationRef.current = null;
//       }
//       scaleAnim.setValue(1);
//     }
//     return () => {
//       if (animationRef.current) {
//         animationRef.current.stop();
//         animationRef.current = null;
//       }
//       scaleAnim.setValue(1);
//     };
//   }, [isPlaying]);

//   return (
//     <Pressable style={styles.audioContainer} onPress={() => onPress(uri, id)}>
//       {isLoading ? (
//         <ActivityIndicator
//           size={wp(4.5)}
//           color={COLORS.primary}
//           style={{ marginRight: wp(2) }}
//         />
//       ) : (
//         <Animated.View
//           style={[styles.audioButton, { transform: [{ scale: scaleAnim }] }]}
//         >
//           <Ionicons name={isPlaying ? "pause" : "play"} size={wp(5)} color="#fff" />
//         </Animated.View>
//       )}
//       <Text style={styles.audioLabel}>{aName || "Play"}</Text>
//     </Pressable>
//   );
// }

// const styles = StyleSheet.create({
//   sectionTitle: {
//     fontSize: wp(4),
//     fontFamily: "Poppins_600SemiBold",
//     marginTop: hp(1),
//     color: COLORS.primary,
//   },
//   updateWrapper: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginVertical: hp(1.5),
//     paddingHorizontal: wp(5),
//   },
//   updateLine: {
//     flex: 1,
//     height: 1,
//     backgroundColor: "#e0e0e0",
//   },
//   updateContent: {
//     maxWidth: wp(70),
//     marginHorizontal: wp(3),
//     backgroundColor: "#f4f6f8",
//     paddingVertical: hp(0.8),
//     paddingHorizontal: wp(4),
//     alignItems: "center",
//     borderWidth: wp(0.4),
//     borderColor: COLORS?.primary,
//     borderRadius: wp(5),
//   },
//   updateLabel: {
//     fontSize: wp(3),
//     fontFamily: "Poppins_600SemiBold",
//     color: "#666",
//     marginBottom: hp(0.3),
//   },
//   updateMessage: {
//     fontSize: wp(3.2),
//     fontFamily: "Poppins_400Regular",
//     color: "#444",
//     textAlign: "center",
//   },
//   updateTime: {
//     fontSize: wp(2.8),
//     color: "#999",
//     marginTop: hp(0.4),
//   },
//   commentRow: {
//     width: "100%",
//     marginBottom: hp(1),
//   },
//   commentBubble: {
//     maxWidth: "85%",
//     paddingHorizontal: wp(3),
//     paddingVertical: hp(1),
//     borderRadius: wp(3),
//   },
//   leftBubble: {
//     alignSelf: "flex-start",
//     backgroundColor: "#f1f1f1",
//     marginRight: wp(10),
//     borderTopLeftRadius: wp(0.5),
//     width: "100%",
//   },
//   mediaItem: {
//     width: wp(20),
//     height: wp(20),
//     borderRadius: wp(2),
//     borderWidth: wp(0.5),
//     borderColor: COLORS.primary,
//     marginRight: wp(2),
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#000",
//     overflow: "hidden",
//   },
//   playButtonOverlay: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "rgba(0,0,0,0.3)",
//     borderRadius: wp(2),
//   },
//   rightBubble: {
//     alignSelf: "flex-end",
//     backgroundColor: "#DCF8C6",
//     marginLeft: wp(10),
//     borderTopRightRadius: wp(0.5),
//     width: "100%",
//   },
//   headerRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: hp(0.3),
//   },
//   dateText: {
//     fontSize: wp(2.9),
//     color: "#555",
//     fontFamily: "Poppins_600SemiBold",
//     alignSelf: "flex-end",
//     marginTop: hp(0.1),
//   },
//   commentText: {
//     fontFamily: "Poppins_400Regular",
//     fontSize: wp(4),
//     color: "#000",
//     marginTop: hp(0.5),
//   },
//   docRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "rgba(255,255,255,0.7)",
//     borderRadius: wp(2),
//     padding: wp(2),
//     marginTop: hp(0.8),
//     borderWidth: wp(0.3),
//     borderColor: COLORS.primary,
//   },
//   docName: {
//     flex: 1,
//     marginHorizontal: wp(2),
//     fontSize: wp(3.4),
//     fontFamily: "Poppins_400Regular",
//     color: "#000",
//   },
//   audioContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: hp(1.2),
//   },
//   audioButton: {
//     width: wp(8),
//     height: wp(8),
//     borderRadius: wp(4),
//     backgroundColor: COLORS.primary,
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: wp(3),
//   },
//   audioLabel: {
//     fontFamily: "Poppins_600SemiBold",
//     color: COLORS.primary,
//     lineHeight: hp(2.6),
//   },
//   skeletonContainer: {
//     backgroundColor: "#ccc",
//     padding: wp(3),
//     borderRadius: wp(2),
//     marginTop: wp(2),
//   },
//   centerInfoContainer: {
//     alignItems: "center",
//     marginVertical: hp(1),
//   },
//   centerInfoText: {
//     fontSize: wp(3.5),
//     color: "#999",
//     backgroundColor: "#f2f2f2",
//     paddingHorizontal: wp(4),
//     paddingVertical: hp(0.1),
//     borderRadius: wp(10),
//     lineHeight: hp(3),
//   },
//   skeletonTitle: {
//     width: "60%",
//     height: hp(3),
//     backgroundColor: "#e0e0e0",
//     borderRadius: wp(1.5),
//     marginBottom: hp(1),
//   },
//   skeletonSubTitle: {
//     width: "40%",
//     height: hp(2.5),
//     backgroundColor: "#e0e0e0",
//     borderRadius: wp(1.5),
//   },
//   userRow: {
//     flexDirection: "row",
//     flex: 1,
//   },
//   avatar: {
//     width: wp(9),
//     height: wp(9),
//     borderRadius: wp(4.5),
//     marginRight: wp(3),
//     borderWidth: wp(0.5),
//     borderColor: COLORS.primary,
//   },
//   actionOverlay: {
//   flex: 1,
//   backgroundColor: "rgba(0,0,0,0.45)",
//   justifyContent: "center",
//   alignItems: "center",
// },
// actionBox: {
//   width: wp(75),
//   backgroundColor: "#fff",
//   borderRadius: wp(3),
//   paddingVertical: hp(1.5),
//   paddingHorizontal: wp(4),
// },
// actionTitle: {
//   fontFamily: "Poppins_600SemiBold",
//   fontSize: wp(4.2),
//   color: "#222",
//   marginBottom: hp(1),
// },
// actionSub: {
//   fontFamily: "Poppins_400Regular",
//   fontSize: wp(3.4),
//   color: "#666",
//   marginBottom: hp(1.5),
// },
// actionBtn: {
//   flexDirection: "row",
//   alignItems: "center",
//   paddingVertical: hp(1.3),
//   borderTopWidth: 1,
//   borderTopColor: "#eee",
// },
// actionText: {
//   fontFamily: "Poppins_500Medium",
//   fontSize: wp(3.8),
//   color: "#222",
//   marginLeft: wp(3),
// },
// confirmRow: {
//   flexDirection: "row",
//   justifyContent: "space-between",
// },
// confirmBtn: {
//   flex: 1,
//   alignItems: "center",
//   paddingVertical: hp(1.1),
//   borderRadius: wp(2),
//   marginHorizontal: wp(1),
// },
//   avatarPlaceholder: {
//     backgroundColor: "#fff",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   userTextContainer: {
//     justifyContent: "center",
//   },
//   userName: {
//     fontFamily: "Poppins_600SemiBold",
//     fontSize: wp(3.5),
//     color: COLORS.primary,
//     textTransform: "capitalize",
//   },
//   userSubText: {
//     fontFamily: "Poppins_600SemiBold",
//     fontSize: wp(3),
//     color: "#222",
//     position: "relative",
//     bottom: hp(0.4),
//   },
// });

import { Ionicons } from "@expo/vector-icons";
import { Audio, Video } from "expo-av";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator, Animated, FlatList, Image, ImageBackground, Linking, Modal, Pressable,
  ScrollView, StyleSheet, Text, View
} from "react-native";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import TaskCard from "./TaskCard";

export default function CommentList({
  comments,
  loading, ticketDetails, task, flatListRef,
  openImageViewer,
  loadData, openVideoViewer, statusList,
  onEditComment,     // (comment) => void
  onDeleteComment,   // (comment) => void
}) {
  const { t } = useTranslation();
  const soundRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  // Edit / Delete menu state
  const [actionItem, setActionItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const closeActions = () => {
    setActionItem(null);
    setConfirmDelete(false);
  };

  const showActions = (item) => {
    setConfirmDelete(false);
    setActionItem(item);
  };

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const siteDetails = useSelector(
    (state) => state.auth?.siteDetails?.data?.[0]
  );

  const handleAudioPress = async (uri, id) => {
    try {
      if (playingId === id && soundRef.current) {
        await soundRef.current.pauseAsync();
        setPlayingId(null);
        return;
      }
      setLoadingId(id);
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
      soundRef.current = sound;
      setPlayingId(id);
      setLoadingId(null);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) setPlayingId(null);
      });
    } catch (err) {
      console.log("Audio play error:", err);
      setLoadingId(null);
      setPlayingId(null);
    }
  };

  const openDocument = async (url) => {
    if (!url) return;
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.log("Open document error:", err);
    }
  };

  const renderComment = ({ item }) => {
    const isLeft = item.position === "left";
    const commentId = item.id ?? item.created;
    const imageList = Array.isArray(item.images) ? item.images : [];
    const docList = Array.isArray(item.documents) ? item.documents : [];

    return (
      <>
        <View style={styles.commentRow}>
          <Pressable
            onLongPress={() => {
              // menu only on my own messages (right side)
              if (!isLeft) showActions(item);
            }}
            delayLongPress={350}
            style={[
              styles.commentBubble,
              isLeft ? styles.leftBubble : styles.rightBubble,
            ]}
          >
            {/* Header */}
            <View style={styles.headerRow}>
              <View style={styles.userRow}>
                <CommentAvatar uri={item.user_photo} name={item.user_name} />
                <View style={styles.userTextContainer}>
                  <View
                    style={{
                      flexDirection: "row",
                      maxWidth: wp(70),
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={[styles.userName, { maxWidth: wp(50) }]}
                    >
                      {`${item.user_name || ""}`}
                    </Text>
                    {!!item.employee_id && (
                      <Text style={{ fontSize: wp(3.5), color: "#444" }}>
                        {` (${item.employee_id})`}
                      </Text>
                    )}
                  </View>

                  <Text numberOfLines={1} style={styles.userSubText}>
                    {item?.phone_number ? item.phone_number : t("no_phone")}
                  </Text>
                </View>
              </View>
            </View>

            {!!item.description && (
              <Text style={styles.commentText}>{item.description}</Text>
            )}

            {(imageList.length > 0 || !!item.video) && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginVertical: hp(0.5) }}
              >
                {imageList.map((uri, idx) => (
                  <Pressable key={idx} onPress={() => openImageViewer(uri)}>
                    <Image source={{ uri }} style={styles.mediaItem} />
                  </Pressable>
                ))}

                {!!item.video && (
                  <Pressable onPress={() => openVideoViewer(item.video)}>
                    <View style={styles.mediaItem}>
                      <Video
                        source={{ uri: item.video }}
                        style={StyleSheet.absoluteFill}
                        resizeMode="cover"
                        shouldPlay={false}
                        useNativeControls={false}
                      />
                      <View style={styles.playButtonOverlay}>
                        <Ionicons name="play" size={wp(6)} color="#fff" />
                      </View>
                    </View>
                  </Pressable>
                )}
              </ScrollView>
            )}

            {/* Documents */}
            {docList.map((doc, idx) => (
              <Pressable
                key={idx}
                style={styles.docRow}
                onPress={() => openDocument(doc.url)}
              >
                <Ionicons name="document-text-outline" size={wp(6)} color={COLORS.primary} />
                <Text numberOfLines={1} style={styles.docName}>
                  {doc.name || "Document"}
                </Text>
                <Ionicons name="download-outline" size={wp(5)} color={COLORS.primary} />
              </Pressable>
            ))}

            {!!item.audio && (
              <AudioPlayerButton
                uri={item.audio}
                id={commentId}
                isPlaying={playingId === commentId}
                isLoading={loadingId === commentId}
                onPress={handleAudioPress}
                aName={item.audio_name}
              />
            )}

            <Text style={styles.dateText}>
              {item.is_edited ? "edited · " : ""}
              {item.created}
            </Text>
          </Pressable>
        </View>

        {item?.updated_info > 0 && !!item?.description ? (
          <View style={styles.updateWrapper}>
            <View style={styles.updateLine} />
            <View style={styles.updateContent}>
              <Text numberOfLines={3} style={styles.updateMessage}>
                {`${item.description}`}
              </Text>
              <Text style={styles.updateTime}>{item.created}</Text>
            </View>
            <View style={styles.updateLine} />
          </View>
        ) : null}
      </>
    );
  };

  const renderHeader = () => (
    <View style={{ paddingBottom: hp(2) }}>
      {loading ? (
        <View style={styles.skeletonContainer}>
          <View style={styles.skeletonTitle} />
          <View style={styles.skeletonSubTitle} />
        </View>
      ) : task ? (
        <TaskCard task={ticketDetails} loadData={loadData} statusList={statusList} />
      ) : null}
    </View>
  );

  return (
    <ImageBackground
      source={{ uri: siteDetails?.chatbg }}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <FlatList
        ref={flatListRef}
        data={comments}
        renderItem={renderComment}
        keyExtractor={(item, index) =>
          item.id?.toString() || index.toString()
        }
        ListHeaderComponent={renderHeader}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: wp(3),
          paddingBottom: hp(5),
        }}
        refreshing={!!loading}
        onRefresh={loadData}
        ListEmptyComponent={() =>
          !loading ? (
            <View style={{ marginTop: hp(5), alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: "Poppins_600SemiBold",
                  color: "#ec6161",
                  fontSize: wp(5),
                  textAlign: "center",
                  letterSpacing: 0.5,
                  includeFontPadding: false,
                }}
              >
                {t("no_comments")}
              </Text>
            </View>
          ) : null
        }
      />

      {/* ---------- Edit / Delete menu ---------- */}
      <Modal
        visible={!!actionItem}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeActions}
      >
        <Pressable style={styles.actionOverlay} onPress={closeActions}>
          <Pressable style={styles.actionBox} onPress={() => {}}>
            {!confirmDelete ? (
              <>
                <Text style={styles.actionTitle}>Message</Text>

                {!!actionItem?.description && (
                  <Pressable
                    style={styles.actionBtn}
                    onPress={() => {
                      const item = actionItem;
                      closeActions();
                      onEditComment && onEditComment(item);
                    }}
                  >
                    <Ionicons name="create-outline" size={wp(5)} color={COLORS.primary} />
                    <Text style={styles.actionText}>Edit</Text>
                  </Pressable>
                )}

                <Pressable
                  style={styles.actionBtn}
                  onPress={() => setConfirmDelete(true)}
                >
                  <Ionicons name="trash-outline" size={wp(5)} color="#d93025" />
                  <Text style={[styles.actionText, { color: "#d93025" }]}>Delete</Text>
                </Pressable>

                <Pressable style={styles.actionBtn} onPress={closeActions}>
                  <Ionicons name="close-outline" size={wp(5)} color="#555" />
                  <Text style={styles.actionText}>Cancel</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.actionTitle}>Delete message?</Text>
                <Text style={styles.actionSub}>This message will be removed.</Text>

                <View style={styles.confirmRow}>
                  <Pressable
                    style={[styles.confirmBtn, { backgroundColor: "#eee" }]}
                    onPress={closeActions}
                  >
                    <Text style={styles.confirmText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.confirmBtn, { backgroundColor: "#d93025" }]}
                    onPress={() => {
                      const item = actionItem;
                      closeActions();
                      onDeleteComment && onDeleteComment(item);
                    }}
                  >
                    <Text style={[styles.confirmText, { color: "#fff" }]}>Delete</Text>
                  </Pressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </ImageBackground>
  );
}

/* ---------------- AVATAR (image, or initials if it fails) ---------------- */
function CommentAvatar({ uri, name }) {
  const [failed, setFailed] = useState(false);

  const initials = (name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={styles.avatar}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <View style={[styles.avatar, styles.avatarPlaceholder]}>
      {initials ? (
        <Text
          style={{
            fontFamily: "Poppins_600SemiBold",
            fontSize: wp(3.5),
            color: COLORS.primary,
          }}
        >
          {initials}
        </Text>
      ) : (
        <Ionicons name="person" size={wp(5)} color={COLORS.primary} />
      )}
    </View>
  );
}

/* ---------------- AUDIO PLAYER ---------------- */
function AudioPlayerButton({ uri, id, isPlaying, isLoading, onPress, aName }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const animationRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      animationRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.15, duration: 500, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      );
      animationRef.current.start();
    } else {
      if (animationRef.current) {
        animationRef.current.stop();
        animationRef.current = null;
      }
      scaleAnim.setValue(1);
    }
    return () => {
      if (animationRef.current) {
        animationRef.current.stop();
        animationRef.current = null;
      }
      scaleAnim.setValue(1);
    };
  }, [isPlaying]);

  return (
    <Pressable style={styles.audioContainer} onPress={() => onPress(uri, id)}>
      {isLoading ? (
        <ActivityIndicator
          size={wp(4.5)}
          color={COLORS.primary}
          style={{ marginRight: wp(2) }}
        />
      ) : (
        <Animated.View
          style={[styles.audioButton, { transform: [{ scale: scaleAnim }] }]}
        >
          <Ionicons name={isPlaying ? "pause" : "play"} size={wp(5)} color="#fff" />
        </Animated.View>
      )}
      <Text style={styles.audioLabel}>{aName || "Play"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: wp(4),
    fontFamily: "Poppins_600SemiBold",
    marginTop: hp(1),
    color: COLORS.primary,
  },
  updateWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: hp(1.5),
    paddingHorizontal: wp(5),
  },
  updateLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#e0e0e0",
  },
  updateContent: {
    maxWidth: wp(70),
    marginHorizontal: wp(3),
    backgroundColor: "#f4f6f8",
    paddingVertical: hp(0.8),
    paddingHorizontal: wp(4),
    alignItems: "center",
    borderWidth: wp(0.4),
    borderColor: COLORS?.primary,
    borderRadius: wp(5),
  },
  updateLabel: {
    fontSize: wp(3),
    fontFamily: "Poppins_600SemiBold",
    color: "#666",
    marginBottom: hp(0.3),
  },
  updateMessage: {
    fontSize: wp(3.2),
    fontFamily: "Poppins_400Regular",
    color: "#444",
    textAlign: "center",
  },
  updateTime: {
    fontSize: wp(2.8),
    color: "#999",
    marginTop: hp(0.4),
  },
  commentRow: {
    width: "100%",
    marginBottom: hp(1),
  },
  commentBubble: {
    maxWidth: "85%",
    paddingHorizontal: wp(3),
    paddingVertical: hp(1),
    borderRadius: wp(3),
  },
  leftBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#f1f1f1",
    marginRight: wp(10),
    borderTopLeftRadius: wp(0.5),
    width: "100%",
  },
  mediaItem: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(2),
    borderWidth: wp(0.5),
    borderColor: COLORS.primary,
    marginRight: wp(2),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
    overflow: "hidden",
  },
  playButtonOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: wp(2),
  },
  rightBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#DCF8C6",
    marginLeft: wp(10),
    borderTopRightRadius: wp(0.5),
    width: "100%",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: hp(0.3),
  },
  dateText: {
    fontSize: wp(2.9),
    color: "#555",
    fontFamily: "Poppins_600SemiBold",
    alignSelf: "flex-end",
    marginTop: hp(0.1),
  },
  commentText: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(4),
    color: "#000",
    marginTop: hp(0.5),
  },
  docRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: wp(2),
    padding: wp(2),
    marginTop: hp(0.8),
    borderWidth: wp(0.3),
    borderColor: COLORS.primary,
  },
  docName: {
    flex: 1,
    marginHorizontal: wp(2),
    fontSize: wp(3.4),
    fontFamily: "Poppins_400Regular",
    color: "#000",
  },
  audioContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: hp(1.2),
  },
  audioButton: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(4),
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp(3),
  },
  audioLabel: {
    fontFamily: "Poppins_600SemiBold",
    color: COLORS.primary,
    lineHeight: hp(2.6),
  },
  skeletonContainer: {
    backgroundColor: "#ccc",
    padding: wp(3),
    borderRadius: wp(2),
    marginTop: wp(2),
  },
  centerInfoContainer: {
    alignItems: "center",
    marginVertical: hp(1),
  },
  centerInfoText: {
    fontSize: wp(3.5),
    color: "#999",
    backgroundColor: "#f2f2f2",
    paddingHorizontal: wp(4),
    paddingVertical: hp(0.1),
    borderRadius: wp(10),
    lineHeight: hp(3),
  },
  skeletonTitle: {
    width: "60%",
    height: hp(3),
    backgroundColor: "#e0e0e0",
    borderRadius: wp(1.5),
    marginBottom: hp(1),
  },
  skeletonSubTitle: {
    width: "40%",
    height: hp(2.5),
    backgroundColor: "#e0e0e0",
    borderRadius: wp(1.5),
  },
  userRow: {
    flexDirection: "row",
    flex: 1,
  },
  avatar: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    marginRight: wp(3),
    borderWidth: wp(0.5),
    borderColor: COLORS.primary,
  },
  avatarPlaceholder: {
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  userTextContainer: {
    justifyContent: "center",
  },
  userName: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.5),
    color: COLORS.primary,
    textTransform: "capitalize",
  },
  userSubText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3),
    color: "#222",
    position: "relative",
    bottom: hp(0.4),
  },

  /* edit / delete menu */
  actionOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionBox: {
    width: wp(75),
    backgroundColor: "#fff",
    borderRadius: wp(3),
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(4),
  },
  actionTitle: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(4.2),
    color: "#222",
    marginBottom: hp(1),
  },
  actionSub: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3.4),
    color: "#666",
    marginBottom: hp(1.5),
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp(1.3),
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  actionText: {
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.8),
    color: "#222",
    marginLeft: wp(3),
  },
  confirmRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  confirmBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: hp(1.1),
    borderRadius: wp(2),
    marginHorizontal: wp(1),
  },
  confirmText: {
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.8),
    color: "#222",
  },
});