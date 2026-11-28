import AsyncStorage from "@react-native-async-storage/async-storage";
import { Audio } from "expo-av";
// import * as FileSystem from "expo-file-system";
import * as FileSystem from "expo-file-system/legacy";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import MediaViewerModal from "./MediaView";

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
}) => {
  const isMe = item.sender == "me";
  const isSelected = selectedMessages.find((m) => m.id === item.id);
  const { showToast } = useToast();
  const soundRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerUri, setViewerUri] = useState(null);
  const [viewerType, setViewerType] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({});
  const [expanded, setExpanded] = useState(false);
  const downloadMedia = async (uri, type = "file", name = "", messageId) => {
    try {
      if (!uri) return;

      setDownloadProgress((prev) => ({
        ...prev,
        [messageId]: 0,
      }));

      const isRemote = uri.startsWith("http");

      let fileName = name || uri.split("/").pop() || `${type}_${Date.now()}`;

      if (!fileName.includes(".")) {
        const ext =
          type === "image"
            ? ".jpg"
            : type === "video"
              ? ".mp4"
              : type === "audio"
                ? ".mp3"
                : ".bin";

        fileName += ext;
      }
      const cachePath = FileSystem.cacheDirectory + fileName;
      const result = await FileSystem.downloadAsync(uri, cachePath, {
        progressDivider: 1,
        progress: (data) => {
          const total = data.totalBytesExpectedToWrite;
          if (!total || total === 0) return;
          const progress = data.totalBytesWritten / total;
          setDownloadProgress((prev) => ({
            ...prev,
            [messageId]: Math.min(Math.max(progress, 0), 1),
          }));
        },
      });
      let localUri = result.uri;
      let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

      if (!directoryUri) {
        const permission =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

        if (!permission.granted) {
          return;
        }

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
      const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
        directoryUri,
        fileName,
        mime,
      );
      const base64 = await FileSystem.readAsStringAsync(localUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await FileSystem.StorageAccessFramework.writeAsStringAsync(
        fileUri,
        base64,
        {
          encoding: FileSystem.EncodingType.Base64,
        },
      );
      showToast?.("Downloaded successfully", "success");
    } catch (e) {
      console.log("DOWNLOAD ERROR:", e);
      showToast?.("Download failed", "error");
    } finally {
      setTimeout(() => {
        setDownloadProgress((prev) => ({
          ...prev,
          [messageId]: null,
        }));
      }, 500);
    }
  };
  useEffect(() => {
    // console?.log(JSON.stringify(item, null, 2));
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const formatTime = (millis = 0) => {
    const sec = Math.floor(millis / 1000);
    const min = Math.floor(sec / 60);
    return `${min}:${String(sec % 60).padStart(2, "0")}`;
  };
  const handleAudioPress = async (uri, id) => {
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
        {
          uri: `https://icspro.in/${uri}`,
        },
        {
          shouldPlay: true,
        },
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
  const openMedia = (uri, type) => {
    setViewerUri(uri);
    setViewerType(type);
    setViewerVisible(true);
  };
  const handleDownload = (url, name) => {
    console.log("Download file:", url, name);
    alert("Download started (connect file system logic here)");
  };

  const renderFileBox = (file) => {
    const messageId = item._id || item.id;
    const progress = downloadProgress?.[messageId];
    const isValidNumber = typeof progress === "number" && !isNaN(progress);
    const isDownloading = isValidNumber && progress > 0 && progress < 1;
    const progressPercent = isValidNumber ? Math.round(progress * 100) : 0;

    return (
      <View style={styles.fileBox}>
        <Ionicons name="document-attach-outline" size={wp(6)} color="#555" />
        <View style={{ marginHorizontal: 10, flex: 1 }}>
          <Text numberOfLines={1} style={styles.fileName}>
            {file?.name || "Unknown file"}
          </Text>
          <Text style={styles.fileSize}>{file.size || "Unknown size"}</Text>
          {/* Progress text */}
          {isValidNumber && progress >= 0 && progress < 1 && (
            <Text
              style={{ fontSize: wp(2.5), color: COLORS.primary, marginTop: 2 }}
            >
              {progress === 0
                ? "Starting download..."
                : `Downloading... ${progressPercent}%`}
            </Text>
          )}
        </View>
        <TouchableOpacity
          disabled={downloading}
          onPress={() =>
            downloadMedia(
              `https://icspro.in/${file.url}`,
              file.type,
              file.name,
              messageId,
            )
          }
          style={[
            styles.downloadBtn,
            { backgroundColor: COLORS.primary },
            downloading && { opacity: 0.8 },
          ]}
        >
          {downloading ? (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={{ color: "#fff", fontSize: wp(2.5), marginTop: 2 }}>
                {progressPercent}%
              </Text>
            </View>
          ) : (
            <Ionicons name="download-outline" size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    );
  };
  return (
    <>
      <MediaViewerModal
        visible={viewerVisible}
        uri={viewerUri}
        type={viewerType}
        onClose={() => setViewerVisible(false)}
      />
      <View
        ref={(ref) => {
          if (ref) swipeRefs.current.set(item.id, ref);
        }}
      >
        <TouchableOpacity
          disabled={item?.deleted}
          style={{ flex: 1 }}
          activeOpacity={0.9}
          onLongPress={() => toggleSelectMessage(item)}
          onPress={() => {
            if (selectionMode) {
              toggleSelectMessage(item);
              return;
            }
            setSelectedMsg(item);
            setShowActionModal(true);
          }}
        >
          {/* <Text>{JSON.stringify(item)}</Text> */}
          <View
            style={[
              styles.row,
              isMe ? styles.right : styles.left,
              isSelected && {
                opacity: 0.6,
                backgroundColor: COLORS?.primary + 85,
                borderRadius: wp(2),
              },
            ]}
          >
            <View
              style={[
                styles.bubble,
                isMe ? styles.myBubble : styles.theirBubble,
              ]}
            >
              {item?.replyTo?.text && (
                <Pressable
                  onPress={() => {
                    scrollToReplyMessage(item?.replyTo?.id);
                  }}
                  //  replyTo {"attachment": null, "deleted": false, "edited": false, "forwardedFrom": null, "id": "6a4cf2ee9e49e20a51cac86b", "readBy": ["6a476446b913e476472145bd"], "replyTo": null, "sender": "them", "senderName": "Nantha kumar .S", "starred": false, "status": "them", "text": "hi", "time": "6:07 pm"}
                  // need to scroll to that message
                  style={{
                    backgroundColor: "#E5F9FF",
                    borderRadius: wp(2),
                    borderLeftWidth: wp(0.5),
                    borderColor: COLORS?.primary,
                    paddingHorizontal: wp(2),
                    padding: wp(1),
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Poppins_400Regular",
                      fontSize: wp(2.8),
                    }}
                    numberOfLines={2}
                  >
                    {item?.replyTo?.text}
                  </Text>
                </Pressable>
              )}

              {item?.forwardedFrom && (
                <Text
                  numberOfLines={1}
                  style={[
                    styles.senderName,
                    {
                      fontSize: wp(2.5),
                      fontFamily: "Poppins_400Regular",
                      color: isMe ? "#fff" : "#000",
                    },
                  ]}
                >
                  {"↱ Forwarded"}
                </Text>
              )}
              {!!item.text && (
                <>
                  <Text
                    numberOfLines={item?.deleted ? 1 : expanded ? undefined : 5}
                    style={[
                      {
                        color: isMe ? "#fff" : "#222",
                        fontFamily: "Poppins_400Regular",
                        fontSize: wp(3.4),
                      },
                      item?.deleted && {
                        color: isMe ? "#fff" : "#666",
                        fontStyle: "italic",
                        fontSize: wp(2.9),
                      },
                    ]}
                  >
                    {item.text}
                  </Text>
                  {!item?.deleted && item.text?.length > 120 && (
                    <TouchableOpacity
                      onPress={() => setExpanded((prev) => !prev)}
                    >
                      <Text
                        style={{
                          color: isMe ? "#fff" : COLORS.primary,
                          marginTop: 4,
                          fontSize: wp(3.5),
                          fontFamily: "Poppins_600SemiBold",
                          zIndex: 99999,
                        }}
                      >
                        {expanded ? "Show less" : "Show more"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
              {item?.reaction &&
                !item?.deleted &&
                Object.entries(item.reaction).map(([emoji, users]) => (
                  <Text key={emoji} style={{ fontSize: wp(3) }}>
                    {emoji}
                  </Text>
                ))}
              {item.attachment && (
                <>
                  {item.attachment.type === "image" && (
                    <TouchableOpacity
                      onPress={() =>
                        openMedia(
                          `https://icspro.in/${item.attachment.url}`,
                          "image",
                        )
                      }
                    >
                      <Image
                        source={{
                          uri: `https://icspro.in/${item.attachment.url}`,
                        }}
                        style={styles.image}
                      />
                    </TouchableOpacity>
                  )}
                  {item.attachment.type === "video" && (
                    <TouchableOpacity
                      onPress={() =>
                        openMedia(
                          `https://icspro.in/${item.attachment.url}`,
                          "video",
                        )
                      }
                      style={styles.videoBox}
                    >
                      <Ionicons name="play-circle" size={wp(10)} color="#fff" />
                      <Text style={styles.videoText}>Tap to play video</Text>
                    </TouchableOpacity>
                  )}

                  {item.attachment.type === "audio" && (
                    <TouchableOpacity
                      onPress={() =>
                        handleAudioPress(item.attachment.url, item.id)
                      }
                      style={[
                        styles.audioBox,
                        {
                          backgroundColor: isMe ? "#DCF8C6" : "#f9f9f9",
                        },
                      ]}
                    >
                      {playingId == item?.id ? (
                        <Image
                          style={{
                            width: wp(30),
                            height: wp(12),
                          }}
                          source={require("../../assets/mxj_files-soundwave.gif")}
                        />
                      ) : (
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: "Poppins_400Regular",
                            fontSize: wp(2.5),
                            maxWidth: hp(20),
                            textTransform: "capitalize",
                          }}
                        >
                          {item?.attachment?.name || "Audio"}
                        </Text>
                      )}

                      {loadingId === item.id ? (
                        <View
                          style={{
                            width: wp(10),
                          }}
                        >
                          <ActivityIndicator
                            size="small"
                            color={COLORS.primary}
                          />
                        </View>
                      ) : (
                        <Ionicons
                          name={
                            playingId === item.id
                              ? "pause-circle"
                              : "play-circle"
                          }
                          size={wp(10)}
                          color={COLORS.primary}
                        />
                      )}
                      <View style={{ flex: 1, marginHorizontal: wp(1) }}>
                        <View style={styles.waveContainer}>
                          <View
                            style={[
                              styles.waveProgress,
                              {
                                width:
                                  playingId === item.id && duration > 0
                                    ? `${(position / duration) * 100}%`
                                    : "0%",
                              },
                            ]}
                          />
                        </View>
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            marginTop: 4,
                          }}
                        >
                          <Text style={styles.audioTime}>
                            {formatTime(playingId === item.id ? position : 0)}
                          </Text>

                          <Text style={styles.audioTime}>
                            {formatTime(duration)}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}

                  {!["image", "video", "audio"].includes(
                    item.attachment.type,
                  ) && renderFileBox(item.attachment)}
                </>
              )}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                }}
              >
                {item?.edited && (
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.senderName,
                      {
                        fontSize: wp(2.4),
                        fontFamily: "Poppins_400Regular",
                        lineHeight: wp(6),
                        marginRight: wp(1),
                        color: isMe ? "#fff" : "#0000",
                        fontStyle: "italic",
                      },
                    ]}
                  >
                    {"edited"}
                  </Text>
                )}
                <Text
                  style={[
                    styles.time,
                    {
                      color: isMe ? "#fff" : "#222",
                    },
                  ]}
                >
                  {item?.time}
                </Text>

                {isMe && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginTop: 2,
                    }}
                  >
                    {item?.readBy?.length > 0 ? (
                      <Ionicons
                        name="checkmark-done-outline"
                        size={wp(4)}
                        color="#fff"
                        style={{ marginLeft: 4 }}
                      />
                    ) : (
                      <Ionicons
                        name="checkmark-outline"
                        size={wp(4)}
                        color={isMe ? "#fff" : "#fff"}
                        style={{ marginLeft: 4 }}
                      />
                    )}
                  </View>
                )}
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </>
  );
};
export default React.memo(ChatMessageItem);
const styles = StyleSheet.create({
  row: { marginVertical: hp(0.5) },
  left: { alignItems: "flex-start" },
  right: { alignItems: "flex-end" },

  bubble: {
    maxWidth: "75%",
    padding: wp(2),
    borderRadius: wp(2),
  },

  myBubble: {
    backgroundColor: COLORS.primary + "99",
  },
  audioBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 20,
    minWidth: wp(60),
  },
  waveContainer: {
    height: 4,
    backgroundColor: "#D8D8D8",
    borderRadius: 2,
    overflow: "hidden",
  },
  waveProgress: {
    height: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },

  audioTime: {
    fontSize: wp(2.5),
    color: "#555",
    fontFamily: "Poppins_400Regular",
  },

  theirBubble: {
    backgroundColor: "#fff",
  },

  image: {
    width: wp(25),
    height: wp(25),
    borderRadius: 6,
  },

  videoBox: {
    width: wp(45),
    height: wp(30),
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },

  videoText: {
    color: "#fff",
    fontSize: wp(2.5),
  },
  fileBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F2",
    padding: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  fileName: {
    color: "#222",
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3),
  },

  fileSize: {
    fontSize: wp(2.5),
    color: "#777",
    fontFamily: "Poppins_400Regular",
  },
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
    backgroundColor: "#444",
    padding: 10,
    borderRadius: 12,
  },
  time: {
    fontSize: wp(2.5),
    marginTop: hp(0.3),
    opacity: 0.6,
    textAlign: "right",
  },
  swipeActionArea: {
    justifyContent: "center",
    alignItems: "center",
    width: wp(25),
  },

  swipeHint: { fontWeight: "600" },
});
