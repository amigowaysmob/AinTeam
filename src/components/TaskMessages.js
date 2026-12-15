import { FontAwesome, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Image,
    ImageBackground,
    Keyboard, KeyboardAvoidingView, Platform,
    StyleSheet, Text,
    TextInput, TouchableOpacity,
    View
} from "react-native";
import { useSelector } from "react-redux";
import { getStoredLanguage } from "../../app/i18ns";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import { BASE_URL, fetchData } from "./api/Api";
import AttachmentModal from "./AttacthcModal";
import CommentList from "./Commentlist";
import CommonHeader from "./CommonHeader";
import MediaViewerModal from "./MediaView";

const MAX_DOC_MB = 10;
const MAX_DOCS = 3;

export default function TaskMessages({ route }) {
  const navigation = useNavigation();
  const { showToast } = useToast();
  const { task } = route?.params || {};
  const { t } = useTranslation();
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data
  );
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");
  const [images, setImages] = useState([]);
  const [video, setVideo] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [audioAttachment, setAudioAttachment] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [ticketDetails, setTicketDetails] = useState(null);
  const [statusList, setstatusList] = useState(null);
  const [editingComment, setEditingComment] = useState(null);

  const [mediaType, setMediaType] = useState(null);
  const flatListRef = useRef(null);

  // Keyboard handling
  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () => {
      setIsKeyboardOpen(true);
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        150
      );
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () =>
      setIsKeyboardOpen(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const [selectedMedia, setSelectedMedia] = useState(null);
  const openMediaViewer = (item) => {
    setSelectedMedia(item);
    setViewerVisible(true);
  };
  const openImageViewer = (uri) => openMediaViewer({ uri, type: "image" });
  const openVideoViewer = (uri) => openMediaViewer({ uri, type: "video" });

  /* ---------- local (on-device) edit / delete storage ---------- */
  const storeKey = `local_chat_${task?.id}`;

  const getLocal = async () => {
    try {
      const raw = await AsyncStorage.getItem(storeKey);
      return raw ? JSON.parse(raw) : { edits: {}, deleted: [] };
    } catch (e) {
      return { edits: {}, deleted: [] };
    }
  };

  const saveLocal = async (data) => {
    try {
      await AsyncStorage.setItem(storeKey, JSON.stringify(data));
    } catch (e) {
      console.log("Local save error:", e);
    }
  };

  // apply saved edits and deletes on top of the server list
  const applyLocal = (list, local) =>
    list
      .filter((c) => !local.deleted.includes(String(c.id)))
      .map((c) =>
        local.edits[String(c.id)] !== undefined
          ? { ...c, description: local.edits[String(c.id)], is_edited: true }
          : c
      );

  const handleEditComment = (comment) => {
    console.log("handleEditComment called:", comment?.id);
    setEditingComment(comment);
    setText(comment?.description || "");
  };

  const cancelEdit = () => {
    setEditingComment(null);
    setText("");
  };

  const handleDeleteComment = async (comment) => {
    console.log("handleDeleteComment called:", comment?.id);
    const local = await getLocal();
    local.deleted.push(String(comment.id));
    await saveLocal(local);
    setComments((prev) =>
      prev.filter((c) => String(c.id) !== String(comment.id))
    );
  };

  const loadCommentsD = async () => {
    const lang = await getStoredLanguage();
    setLoading(true);
    try {
      const response = await fetchData("app-employee-task-detail", "POST", {
        id: task?.id,
        lang,
        user_id: profileDetails?.id,
      });
      if (!response?.data?.ticket_detail?.status) {
        navigation?.goBack();
      }
      setTicketDetails(response?.data?.ticket_detail);

      const local = await getLocal();
      setComments(applyLocal(response?.data?.ticket_comments || [], local));

      setstatusList(response?.data?.ticketStatus);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const removeMedia = (index, isVideo) => {
    if (isVideo) {
      setVideo([]);
    } else {
      setImages((prev) => prev.filter((_, i) => i !== index));
    }
  };

  // Load comments when screen is focused
  useFocusEffect(
    useCallback(() => {
      if (!task?.id) return;
      loadCommentsD();
    }, [task])
  );

  // Unified media picker (images / video)
  const pickMedia = async (source) => {
    setModalVisible(false);
    let permissionResult;
    if (source === "camera") {
      permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    } else {
      permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    }

    if (!permissionResult?.granted) return;

    const options = {
      mediaTypes:
        mediaType === "video"
          ? ImagePicker.MediaTypeOptions.Videos
          : ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    };

    if (mediaType === "image" && source === "gallery") {
      options.allowsMultipleSelection = true;
      options.selectionLimit = 3 - images.length;
    }

    let result;
    if (source === "camera") {
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets?.length > 0) {
      if (mediaType === "video") {
        const selectedVideo = {
          ...result.assets[0],
          source: source === "camera" ? "Camera" : "Gallery",
        };
        setVideo([selectedVideo]);
      } else {
        const selectedImages = result.assets.map((a) => ({
          ...a,
          source: source === "camera" ? "Camera" : "Gallery",
        }));
        setImages((prev) => [...prev, ...selectedImages]);
      }
    }
  };

  // Document picker
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "application/vnd.ms-powerpoint",
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          "text/plain",
          "text/csv",
        ],
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;

      const valid = result.assets.filter(
        (a) => !a.size || a.size <= MAX_DOC_MB * 1024 * 1024
      );
      if (valid.length < result.assets.length) {
        showToast(`Files larger than ${MAX_DOC_MB} MB were skipped`, "error");
      }
      setDocuments((prev) => [...prev, ...valid].slice(0, MAX_DOCS));
    } catch (e) {
      console.log("Document pick error:", e);
    }
  };

  const removeDocument = (index) =>
    setDocuments((prev) => prev.filter((_, i) => i !== index));

  const handleAudioRecorded = (audio) => setAudioAttachment(audio);
  const removeAudioAttachment = () => setAudioAttachment(null);

  const [compressionProgress, setCompressionProgress] = useState(0);
  const [isCompressing, setIsCompressing] = useState(false);

  const compressVideoFast = async (videoUri) => {
    try {
      setIsCompressing(true);
      setCompressionProgress(1);
      console.log("⚡ Skipping compression, using original video:", videoUri);
      return videoUri;
    } catch (error) {
      console.log("❌ Error:", error);
      return videoUri;
    } finally {
      setIsCompressing(false);
      setCompressionProgress(0);
    }
  };

  const handleSend = async () => {
    // ---------- EDIT MODE (frontend only) ----------
    if (editingComment) {
      if (!text.trim()) {
        showToast("Message cannot be empty", "error");
        return;
      }
      const newText = text.trim();
      const local = await getLocal();
      local.edits[String(editingComment.id)] = newText;
      await saveLocal(local);

      setComments((prev) =>
        prev.map((c) =>
          String(c.id) === String(editingComment.id)
            ? { ...c, description: newText, is_edited: true }
            : c
        )
      );
      cancelEdit();
      return;
    }

    // ---------- NORMAL SEND ----------
    if (
      !text.trim() &&
      images.length === 0 &&
      !audioAttachment &&
      !video.length &&
      !documents.length
    ) {
      showToast(
        "Please write a comment, select a file, or record audio",
        "error"
      );
      return;
    }
    if (!profileDetails?.id || !task?.id) return;
    setSending(true);
    try {
      const formData = new FormData();
      formData.append("user_id", profileDetails.id.toString());
      formData.append("task_id", task.id.toString());
      formData.append("description", text.trim());

      // Images
      images.forEach((img, index) => {
        formData.append("image[]", {
          uri: img.uri,
          name: `comment_${Date.now()}_${index}.jpg`,
          type: img.mimeType || "image/jpeg",
        });
      });

      // Video
      for (let i = 0; i < video.length; i++) {
        const originalVideo = video[i];
        const compressedUri = await compressVideoFast(originalVideo.uri);
        formData.append("video", {
          uri: compressedUri,
          name: `comment_${Date.now()}_${i}.mp4`,
          type: originalVideo.mimeType || "video/mp4",
        });
      }

      // Audio
      if (audioAttachment) {
        formData.append("audio", {
          uri: audioAttachment.uri,
          name: `audio_${Date.now()}.m4a`,
          type: "audio/m4a",
        });
      }

      // Documents
      documents.forEach((doc, index) => {
        formData.append("document", {
          uri: doc.uri,
          name: doc.name || `document_${Date.now()}_${index}`,
          type: doc.mimeType || "application/octet-stream",
        });
      });

      const response = await fetch(`${BASE_URL}app-employee-add-task-comment`, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });

      const resultJson = await response.json();

      if (resultJson?.success || resultJson?.text === "Success") {
        showToast(resultJson?.message || "Comment sent", "success");

        setComments((prev) => [
          ...prev,
          {
            id: Date.now(),
            position: "right",
            user_name: profileDetails?.employeeName,
            description: text.trim(),
            images: images.map((i) => i.uri),
            audio: audioAttachment?.uri,
            video: video[0]?.uri,
            documents: documents.map((d) => ({ name: d.name, url: d.uri })),
          },
        ]);

        setText("");
        setImages([]);
        setAudioAttachment(null);
        setVideo([]);
        setDocuments([]);
        loadCommentsD();
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      } else {
        showToast(resultJson?.message || "Failed to send comment", "error");
      }
    } catch (error) {
      console.error("API Error:", error);
      showToast("Something went wrong while sending comment", "error");
    } finally {
      setSending(false);
    }
  };

  const mediaList = [...images, ...video];
  const hasContent =
    text.trim() || audioAttachment || mediaList.length > 0 || documents.length > 0;

  return (
    <ImageBackground
      source={require("../../assets/chatBg.jpg")}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={{
          flex: 1,
          backgroundColor: "transparent",
          paddingBottom: isKeyboardOpen ? hp(5) : 0,
        }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {isCompressing && (
          <View style={{ margin: wp(2) }}>
            <Text>Video Processing: {(compressionProgress * 100).toFixed(0)}%</Text>
            <View style={{ width: "100%", height: 10, backgroundColor: "#eee", borderRadius: 5, overflow: "hidden", marginTop: 5 }}>
              <View style={{ height: "100%", width: `${compressionProgress * 100}%`, backgroundColor: "#4caf50" }} />
            </View>
          </View>
        )}
        <CommonHeader
          title={task?.title}
          onBackPress={() => navigation.goBack()}
        />

        {/* CommentList component used here */}
        <CommentList
          comments={comments}
          loading={loading}
          ticketDetails={ticketDetails}
          task={task}
          flatListRef={flatListRef}
          openImageViewer={openImageViewer}
          openVideoViewer={openVideoViewer}
          loadData={loadCommentsD}
          statusList={statusList}
          onEditComment={handleEditComment}
          onDeleteComment={handleDeleteComment}
        />

        <View style={styles.inputWrapper}>
          {/* Editing banner */}
          {editingComment && (
            <View style={styles.editBanner}>
              <Ionicons name="create-outline" size={wp(5)} color={COLORS.primary} />
              <Text numberOfLines={1} style={styles.editBannerText}>
                Editing: {editingComment.description}
              </Text>
              <TouchableOpacity onPress={cancelEdit}>
                <Ionicons name="close-circle" size={wp(6)} color="#d93025" />
              </TouchableOpacity>
            </View>
          )}

          {audioAttachment && (
            <View style={styles.audioPreviewContainer}>
              <Text style={{ marginRight: wp(2) }}>🎤 Audio Attached</Text>
              <TouchableOpacity onPress={removeAudioAttachment}>
                <Ionicons name="close-circle" size={28} color="red" />
              </TouchableOpacity>
            </View>
          )}

          {documents.length > 0 && (
            <View style={styles.docPreviewContainer}>
              {documents.map((doc, index) => (
                <View key={index} style={styles.docChip}>
                  <Ionicons name="document-text-outline" size={wp(5)} color={COLORS.primary} />
                  <Text numberOfLines={1} style={styles.docChipText}>{doc.name}</Text>
                  <TouchableOpacity onPress={() => removeDocument(index)}>
                    <Ionicons name="close-circle" size={wp(5.5)} color="red" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {mediaList.length > 0 && (
            <View style={styles.selectedImagesContainer}>
              {mediaList.map((item, index) => {
                const isVideo = item.type?.includes("video");
                return (
                  <View key={index} style={styles.selectedImageWrapper}>
                    <TouchableOpacity onPress={() => openMediaViewer(item)}>
                      <Image source={{ uri: item.uri }} style={styles.selectedImage} />
                      {isVideo && (
                        <View style={styles.playIconContainer}>
                          <Text style={styles.playIcon}>▶</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeMedia(index, isVideo)}
                    >
                      <Text style={styles.removeImageText}>×</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}

          <View style={styles.bottomRow}>
            <View style={styles.textInputContainer}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder={`${t("write_a_comment")} ...`}
                style={styles.textInput}
                placeholderTextColor="#666"
                multiline
              />
              <TouchableOpacity
                onPress={() => {
                  setMediaType("image");
                  setModalVisible(true);
                }}
                style={styles.inlineIcon}
              >
                <FontAwesome name="image" size={wp(7)} color="#000" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setMediaType("video");
                  setModalVisible(true);
                }}
                style={styles.inlineIcon}
              >
                <Ionicons name="videocam-outline" size={wp(7)} color="#000" />
              </TouchableOpacity>
              <TouchableOpacity onPress={pickDocument} style={styles.inlineIcon}>
                <Ionicons name="attach" size={wp(7.5)} color="#000" />
              </TouchableOpacity>
            </View>

            {sending ? (
              <ActivityIndicator
                color={COLORS?.primary}
                size={wp(8)}
                style={{ alignSelf: "center", marginHorizontal: wp(2) }}
              />
            ) : hasContent ? (
              <TouchableOpacity
                onPress={handleSend}
                style={[styles.sendButton, { left: hp(0.1), bottom: hp(0.2) }]}
                disabled={sending}
              >
                <Ionicons
                  name="send"
                  size={wp(8.8)}
                  color={COLORS.primary}
                  style={{ marginRight: wp(2) }}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setMediaType("mic");
                  setModalVisible(true);
                }}
                style={[styles.attachButton, { left: hp(0.5), bottom: hp(0.9) }]}
              >
                <Ionicons name="mic" size={wp(9)} color="#000" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <AttachmentModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onCamera={() => pickMedia("camera")}
          onFile={() => pickMedia("gallery")}
          onAudioRecorded={handleAudioRecorded}
          hideMic={mediaType !== "mic"}
          mediaType={mediaType}
          setmediaType={setMediaType}
        />
        <MediaViewerModal
          visible={viewerVisible}
          uri={selectedMedia?.uri}
          type={selectedMedia?.type?.includes("video") ? "video" : "image"}
          onClose={() => {
            setViewerVisible(false);
            setSelectedMedia(null);
          }}
        />
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  inputWrapper: {
    padding: wp(1), backgroundColor: "#fff", borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  editBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f4f6f8",
    borderRadius: wp(2),
    padding: wp(2),
    marginBottom: hp(0.5),
    borderLeftWidth: wp(1),
    borderLeftColor: COLORS.primary,
  },
  editBannerText: {
    flex: 1,
    marginHorizontal: wp(2),
    fontSize: wp(3.4),
    fontFamily: "Poppins_400Regular",
    color: COLORS.primary,
  },
  playIconContainer: {
    position: "absolute", top: hp(0.5), left: wp(3),
    borderRadius: wp(10),
    padding: wp(1),
  },
  playIcon: {
    color: "#ccc",
    fontSize: wp(8),
  },
  bottomRow: {
    flexDirection: "row", alignItems: "flex-end",
  },
  textInputContainer: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#f0f0f0", borderRadius: wp(8),
    paddingHorizontal: wp(4), marginHorizontal: wp(1), borderWidth: wp(0.3), borderColor: "#999",
    maxHeight: hp(15),
    width: wp(83),
  },
  textInput: {
    flex: 1,
    paddingVertical: hp(1.9), fontSize: wp(3.6), fontFamily: "Poppins_400Regular", lineHeight: wp(5.5),
    color: "#000",
  },
  inlineIcon: {
    marginLeft: wp(3),
  },
  attachButton: {
    justifyContent: "center",
    alignItems: "center", position: "relative",
    bottom: hp(0.5), marginHorizontal: wp(1),
  },
  sendButton: {
    paddingHorizontal: wp(3), paddingVertical: hp(0.5), borderRadius: wp(20),
    justifyContent: "center", alignItems: "center",
  },
  selectedImagesContainer: {
    flexDirection: "row", flexWrap: "wrap", marginVertical: hp(1),
  },
  selectedImageWrapper: {
    marginRight: wp(2), marginBottom: hp(1),
    position: "relative",
  },
  selectedImage: { width: wp(16), height: wp(16), borderRadius: wp(2) },
  removeImageButton: {
    position: "absolute", top: -wp(2), right: -wp(2),
    backgroundColor: "#fff", borderRadius: wp(3), padding: 0,
  },
  removeImageText: { fontSize: wp(6), color: "red" },
  audioPreviewContainer: {
    flexDirection: "row",
    alignItems: "center", marginVertical: hp(1),
  },
  docPreviewContainer: { marginVertical: hp(0.5) },
  docChip: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#f0f0f0",
    borderRadius: wp(2), paddingHorizontal: wp(2), paddingVertical: hp(0.6),
    marginBottom: hp(0.5), borderWidth: wp(0.3), borderColor: "#ccc",
  },
  docChipText: {
    flex: 1, marginHorizontal: wp(2), fontSize: wp(3.4),
    fontFamily: "Poppins_400Regular", color: "#000",
  },
});