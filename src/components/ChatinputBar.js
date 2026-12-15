import { Audio, Video } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState } from "react";
import {
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

const ChatInputBar = ({
  inputText,
  setInputText,
  onSend,
  messageInputRef,
  editingMessage,
  onCancelEdit,
  onUpdateMessage,
}) => {
  const [pickedAssets, setPickedAssets] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
      }
    };
  }, []);

  const formatSeconds = (totalSeconds = 0) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  // ---- MULTI IMAGE / VIDEO PICK — no thumbnail package needed ----
  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.8,
    });

    if (result.canceled) return;

    const assets = (result.assets || []).map((a) => ({
      uri: a.uri,
      type: a.type === "video" ? "video" : "image",
    }));

    setPickedAssets((prev) => [...prev, ...assets]);
  };

  const removePickedAsset = (index) => {
    setPickedAssets((prev) => prev.filter((_, i) => i !== index));
  };

  // ---- VOICE RECORDING ----
  const startRecording = async () => {
    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) return;

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY,
      );
      recordingRef.current = recording;
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (e) {
      console.log("Recording start error", e);
    }
  };

  const stopRecording = async (send = true) => {
    try {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      const recording = recordingRef.current;
      const finalSeconds = recordingSeconds;
      if (!recording) {
        setIsRecording(false);
        return;
      }
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      recordingRef.current = null;
      setIsRecording(false);

      if (send && uri) {
        onSend({ uri, type: "audio", duration: finalSeconds });
      }
      setRecordingSeconds(0);
    } catch (e) {
      console.log("Recording stop error", e);
      setIsRecording(false);
    }
  };

  const cancelRecording = () => stopRecording(false);

  const handleSend = () => {
    const text = inputText.trim();

    if (editingMessage) {
      if (!text) return;
      onUpdateMessage(text);
      return;
    }

    if (pickedAssets.length > 0) {
      onSend({ text, uris: pickedAssets });
      setPickedAssets([]);
      setInputText("");
      return;
    }

    if (!text) return;
    onSend({ text });
    setInputText("");
  };

  return (
    <View>
      {editingMessage && (
        <View style={styles.editBar}>
          <Ionicons name="create-outline" size={18} color={COLORS.primary} />
          <Text style={styles.editBarText} numberOfLines={1}>
            Editing message
          </Text>
          <TouchableOpacity onPress={onCancelEdit}>
            <Ionicons name="close" size={20} />
          </TouchableOpacity>
        </View>
      )}

      {!editingMessage && pickedAssets.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.previewRow}
          contentContainerStyle={{ paddingHorizontal: wp(2) }}
        >
          {pickedAssets.map((asset, index) => (
            <View key={`${asset.uri}-${index}`} style={styles.previewItem}>
              {asset.type === "image" ? (
                <Image source={{ uri: asset.uri }} style={styles.previewImage} />
              ) : (
                // Video component itself renders the first frame — no separate
                // thumbnail file needed
                <View style={styles.previewImage}>
                  <Video
                    source={{ uri: asset.uri }}
                    style={StyleSheet.absoluteFillObject}
                    resizeMode="cover"
                    shouldPlay={false}
                    isMuted
                    useNativeControls={false}
                  />
                  <View style={styles.previewPlayBadge}>
                    <Ionicons name="play" size={12} color="#fff" />
                  </View>
                </View>
              )}
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removePickedAsset(index)}
              >
                <Ionicons name="close" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {isRecording ? (
        <View style={styles.recordingBar}>
          <View style={styles.recDot} />
          <Text style={styles.recTimerText}>{formatSeconds(recordingSeconds)}</Text>
          <Text style={styles.recHintText}>Recording voice message...</Text>
          <TouchableOpacity onPress={cancelRecording} style={{ marginRight: wp(3) }}>
            <Ionicons name="trash-outline" size={22} color="#e74c3c" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => stopRecording(true)}>
            <Ionicons name="send" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.row}>
          {!editingMessage && (
            <TouchableOpacity onPress={pickImages} style={styles.iconBtn}>
              <Ionicons name="image-outline" size={wp(6.5)} color="#555" />
            </TouchableOpacity>
          )}

          <TextInput
            ref={messageInputRef}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Message"
            style={styles.input}
            multiline
          />

          {editingMessage ? (
            <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
              <Ionicons name="checkmark" size={wp(5.5)} color="#fff" />
            </TouchableOpacity>
          ) : inputText.trim().length > 0 || pickedAssets.length > 0 ? (
            <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
              <Ionicons name="send" size={wp(5.5)} color="#fff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPressIn={startRecording}
              onPressOut={() => stopRecording(true)}
              style={styles.iconBtn}
            >
              <Ionicons name="mic-outline" size={wp(6.5)} color="#555" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

export default ChatInputBar;

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: wp(2), paddingVertical: wp(2) },
  iconBtn: { padding: wp(2) },
  input: {
    flex: 1,
    maxHeight: hp(12),
    paddingHorizontal: wp(3),
    paddingVertical: Platform.OS === "ios" ? wp(2.5) : wp(1.5),
    backgroundColor: "#f2f2f2",
    borderRadius: wp(5),
    marginHorizontal: wp(1),
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3.6),
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    justifyContent: "center",
    alignItems: "center",
    marginLeft: wp(1),
  },
  editBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF4E5",
    paddingHorizontal: wp(3),
    paddingVertical: wp(2.5),
  },
  editBarText: { flex: 1, marginLeft: wp(2), fontSize: wp(3.3), color: "#333", fontWeight: "500" },
  previewRow: { paddingVertical: wp(2) },
  previewItem: { marginRight: wp(2), position: "relative" },
  previewImage: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(2),
    overflow: "hidden",
    backgroundColor: "#000",
  },
  previewPlayBadge: {
    position: "absolute",
    bottom: 4,
    left: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 8,
    padding: 2,
  },
  removeBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#00000099",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  recordingBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: wp(4), paddingVertical: wp(3) },
  recDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#e74c3c", marginRight: wp(2) },
  recTimerText: { fontSize: wp(3.5), fontWeight: "600", marginRight: wp(3), minWidth: wp(10) },
  recHintText: { flex: 1, color: "#777", fontSize: wp(3) },
});