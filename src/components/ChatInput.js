import { Audio } from "expo-av";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { clearCopiedImage, getCopiedImage } from "./copiedImage";

const ChatInputBar = ({
  inputText,
  setInputText,
  onSend,
  messageInputRef,
  editingMessage,
  onCancelEdit,
  onUpdateMessage,
}) => {
 
  const isTyping = inputText?.trim()?.length > 0;


  const [showAttach, setShowAttach] = useState(false);
const [isRecording, setIsRecording] = useState(false);
const [isPaused, setIsPaused] = useState(false);
const [recordTime, setRecordTime] = useState(0);
const [audioUri, setAudioUri] = useState(null);
const [isPlaying, setIsPlaying] = useState(false);
const recordingRef = useRef(null);
const startingRef = useRef(false);
const recordTimeRef = useRef(0);
const timerRef = useRef(null);
const soundRef = useRef(null);
  const processFile = async (uri) => {
    const newPath = FileSystem.documentDirectory + uri.split("/").pop();
    await FileSystem.copyAsync({
      from: uri,
      to: newPath,
    });
    return newPath;
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });
      if (!result.canceled) {
        const selectedFile = result.assets[0];

        console.log("Name:", selectedFile.name);
        console.log("URI:", selectedFile.uri);
        console.log("Size:", selectedFile.size);
        console.log("MimeType:", selectedFile.mimeType);
        onSend?.({
          type: "file",
          uri: selectedFile.uri,
        });
      }
    } catch (error) {
      console.log(error);
    }
  };
  const openCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        alert("Camera permission required");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        onSend?.({
          type: "image",
          uri,
        });
      }

      setShowAttach(false);
    } catch (e) {
      console.log(e);
    }
  };
//   const openGallery = async () => {
//   try {
//     const permission =
//       await ImagePicker.requestMediaLibraryPermissionsAsync();

//     if (!permission.granted) {
//       alert("Gallery permission required");
//       return;
//     }

//     const result = await ImagePicker.launchImageLibraryAsync(
//       {
//       allowsMultipleSelection: true,  
//       mediaTypes: ImagePicker.MediaTypeOptions.All,
//       quality: 0.7,
//     });

//     if (!result.canceled) {
//       const asset = result.assets[0];

//       const messageType =
//         asset.type === "video" ? "video" : "image";

//       onSend?.({
//         type: messageType,
//         uri: asset.uri,
//       });
//     }

//     setShowAttach(false);
//   } catch (e) {
//     console.log(e);
//   }
// };
  const openGallery = async () => {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Gallery permission required");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      selectionLimit: 10, // optional: max images per pick
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.7,
    });

    setShowAttach(false);

    if (!result.canceled) {
      // send every selected asset, one after another
      for (const asset of result.assets) {
        const messageType = asset.type === "video" ? "video" : "image";

        await onSend?.({
          type: messageType,
          uri: asset.uri,
        });
      }
    }
  } catch (e) {
    console.log(e);
  }
};

const pasteImage = async () => {
  try {
    const copied = getCopiedImage();
    if (!copied) return;

    setShowAttach(false);

    const cleanName =
      copied.uri.split("/").pop().split("?")[0] || `image_${Date.now()}.jpg`;
    const localPath = FileSystem.cacheDirectory + cleanName;

    // download the image to the phone
    const { uri } = await FileSystem.downloadAsync(copied.uri, localPath);

    // send it like a normal gallery image
    await onSend?.({ type: "image", uri });

    clearCopiedImage();
  } catch (e) {
    console.log("Paste image error", e);
    Alert.alert("Could not paste image");
  }
};




const toggleRecording = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };
//   const startRecording = async () => {
//     try {
//       const perm = await Audio.requestPermissionsAsync();
//       if (!perm.granted) {
//         return Alert.alert("Mic permission required");
//       }
//       await Audio.setAudioModeAsync({
//         allowsRecordingIOS: true,
//         playsInSilentModeIOS: true,
//       });

//       const { recording } = await Audio.Recording.createAsync(
//         Audio.RecordingOptionsPresets.HIGH_QUALITY,
//       );

//       setRecording(recording);
//       setIsRecording(true);
//       setRecordTime(0);

//       timerRef.current = setInterval(() => {
//         setRecordTime((t) => t + 1);
//       }, 1000);
//     } catch (e) {
//       console.log(e);
//     }
//   };

//   const stopRecording = async () => {
//     try {
//       setIsRecording(false);
//       clearInterval(timerRef.current);

//       if (!recording) return;

//       await recording.stopAndUnloadAsync();
//       const uri = recording.getURI();

//       const saved = await processFile(uri);

//       setAudioUri(saved);
//       setRecording(null);
//     } catch (e) {
//       console.log(e);
//     }
//   };


const startTimer = () => {
  if (timerRef.current) clearInterval(timerRef.current);
  timerRef.current = setInterval(() => {
    recordTimeRef.current += 1;
    setRecordTime(recordTimeRef.current);
  }, 1000);
};

const clearTimer = () => {
  if (timerRef.current) {
    clearInterval(timerRef.current);
    timerRef.current = null;
  }
};

const startRecording = async () => {
  if (isRecording || startingRef.current) return;
  startingRef.current = true;

  try {
    const perm = await Audio.requestPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Mic permission required");
      return;
    }

    // clean up any leftover recording
    if (recordingRef.current) {
      try {
        await recordingRef.current.stopAndUnloadAsync();
      } catch (e) {}
      recordingRef.current = null;
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY,
    );

    recordingRef.current = recording;
    recordTimeRef.current = 0;
    setRecordTime(0);
    setIsPaused(false);
    setIsRecording(true);
    startTimer();
  } catch (e) {
    console.log("Recording start error", e);
    recordingRef.current = null;
  } finally {
    startingRef.current = false;
  }
};

const pauseRecording = async () => {
  try {
    if (!recordingRef.current || isPaused) return;
    await recordingRef.current.pauseAsync();
    clearTimer();
    setIsPaused(true);
  } catch (e) {
    console.log("Pause error", e);
  }
};

const resumeRecording = async () => {
  try {
    if (!recordingRef.current || !isPaused) return;
    await recordingRef.current.startAsync();
    setIsPaused(false);
    startTimer();
  } catch (e) {
    console.log("Resume error", e);
  }
};

// send = true -> send the voice message, send = false -> delete it
const stopRecording = async (send = true) => {
  clearTimer();
  const rec = recordingRef.current;
  const finalSeconds = recordTimeRef.current;

  recordingRef.current = null;
  setIsRecording(false);
  setIsPaused(false);
  setRecordTime(0);
  recordTimeRef.current = 0;

  if (!rec) return;

  try {
    await rec.stopAndUnloadAsync();
    const uri = rec.getURI();

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
    });

    if (send && uri) {
      const saved = await processFile(uri);
      onSend?.({
        id: Date.now().toString(),
        type: "audio",
        uri: saved,
        duration: finalSeconds,
      });
    }
  } catch (e) {
    console.log("Recording stop error", e);
  }
};

const cancelRecording = () => stopRecording(false);
  const togglePlay = async () => {
    try {
      if (!audioUri) return;

      if (soundRef.current) {
        const status = await soundRef.current.getStatusAsync();
        if (status.isPlaying) {
          await soundRef.current.pauseAsync();
          setIsPlaying(false);
          return;
        }
      }

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      const { sound } = await Audio.Sound.createAsync({ uri: audioUri });

      soundRef.current = sound;
      setIsPlaying(true);

      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) setIsPlaying(false);
      });

      await sound.playAsync();
    } catch (e) {
      console.log(e);
    }
  };
  const [sending, setSending] = useState(false);

  const handleSendPress = () => {
    if (editingMessage) {
      const text = inputText.trim();
      if (!text) return;
      onUpdateMessage?.(text);
      return;
    }

    onSend?.();
  };

const sendAudio = async () => {
  if (!audioUri || sending) return;

  setSending(true);

  onSend?.({
    id: Date.now().toString(),
    type: "audio",
    uri: audioUri,
  });

  setAudioUri(null);
  setSending(false);
};
  const removeAudio = async () => {
    setAudioUri(null);
    setRecordTime(0);
    setIsPlaying(false);

    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  };
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  useEffect(() => {
  return () => {
    clearTimer();
    recordingRef.current?.stopAndUnloadAsync().catch(() => {});
  };
}, []);
  return (
    <View style={styles.wrapper}>
      <Modal
        visible={showAttach}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAttach(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}

          onPress={() => setShowAttach(false)}
        >
          <View style={styles.attachMenu}>
            <TouchableOpacity style={styles.attachItem} onPress={openGallery}>
              <Ionicons name="image" size={wp(9)} />
              <Text>Gallery</Text>
            </TouchableOpacity>
            {getCopiedImage() && (
  <TouchableOpacity style={styles.attachItem} onPress={pasteImage}>
    <Ionicons name="clipboard" size={wp(9)} />
    <Text>Paste image</Text>
  </TouchableOpacity>
)}

            <TouchableOpacity style={styles.attachItem} onPress={openCamera}>
              <Ionicons name="camera" size={wp(9)} />
              <Text>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.attachItem} onPress={pickDocument}>
              <Ionicons name="document" size={wp(9)} />
              <Text>Document</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      {editingMessage && (
        <View style={styles.editBar}>
          <Ionicons name="create-outline" size={18} color={COLORS.primary} />
          <Text style={styles.editBarText} numberOfLines={1}>
            Editing message
          </Text>
          <TouchableOpacity onPress={onCancelEdit}>
            <Ionicons name="close" size={20} color="#555" />
          </TouchableOpacity>
        </View>
      )}
      {audioUri && (
        <View style={styles.previewBox}>
          <TouchableOpacity onPress={togglePlay}>
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={wp(8)}
              color={COLORS.primary}
            />
          </TouchableOpacity>

          <Text style={styles.previewText}>
            Voice message • {formatTime(recordTime)}
          </Text>
          <TouchableOpacity onPress={removeAudio}>
            <Ionicons
              name="trash"
              size={wp(8)}
              color="red"
              style={{
                marginHorizontal: hp(2),
              }}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={sendAudio}>
            <Ionicons name="send" size={wp(7)} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      )}
      {/* {isRecording && (
        // <View style={styles.recordBar}>
        <View style={styles.recordRow}>
          <View style={styles.redDot} />
          <Text style={styles.recordText}>
            Recording... {formatTime(recordTime)}
          </Text>
        </View>
      )} */}
      {isRecording ? (
  <View style={styles.recordRow}>
    {/* Delete */}
    <TouchableOpacity onPress={cancelRecording} style={styles.iconBtn}>
      <Ionicons name="trash-outline" size={26} color="#E53935" />
    </TouchableOpacity>

    {/* Pause / Resume, next to delete */}
    <TouchableOpacity
      onPress={isPaused ? resumeRecording : pauseRecording}
      style={styles.iconBtn}
    >
      <Ionicons
        name={isPaused ? "mic" : "pause-circle-outline"}
        size={26}
        color={isPaused ? "#E53935" : "#555"}
      />
    </TouchableOpacity>

    {/* Timer pill replaces the text input */}
    <View style={styles.timerPill}>
      <View style={[styles.redDot, isPaused && { backgroundColor: "#999" }]} />
      <Text style={styles.timerText}>{formatTime(recordTime)}</Text>
      <Text style={styles.timerHint} numberOfLines={1}>
        {isPaused ? "Paused" : "Recording..."}
      </Text>
    </View>

    {/* Send */}
    <TouchableOpacity onPress={() => stopRecording(true)} style={styles.sendBtn}>
      <Ionicons name="send" size={18} color="#fff" />
    </TouchableOpacity>
  </View>
) : (

      <View style={styles.row}>
        <TouchableOpacity
          onPress={() => setShowAttach(true)}
          style={styles.iconBtn}
        >
          <Ionicons name="add" size={26} />
        </TouchableOpacity>
        {/* <TextInput
          ref={messageInputRef}
          style={styles.input}
          placeholder="Enter message here..."
          value={inputText}
          onChangeText={setInputText}
          multiline
          placeholderTextColor={"#555"}
          textAlignVertical="center"
          scrollEnabled={false}
        /> */}
        <TextInput
  ref={messageInputRef}
  style={styles.input}
  placeholder="Enter message here..."
  value={inputText}
  onChangeText={(t) => {
    console.log("TEXT:", JSON.stringify(t), t.length);   // test line
    setInputText(t);
  }}
  multiline
  placeholderTextColor={"#555"}
  textAlignVertical="center"
  scrollEnabled={false}
  underlineColorAndroid="transparent"   // moved here from styles
/>
        {editingMessage ? (
          <TouchableOpacity onPress={handleSendPress} style={styles.sendBtn}>
            <Ionicons name="checkmark" size={18} color="#fff" />
          </TouchableOpacity>
        ) : isTyping ? (
          <TouchableOpacity onPress={handleSendPress} style={styles.sendBtn}>
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
             ) : (
          <TouchableOpacity onPress={startRecording} style={styles.iconBtn}>
            <Ionicons name="mic" size={26} color="#111" />
          </TouchableOpacity>
        )}
      </View>
    )}
    </View>
  );
};

export default ChatInputBar;

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: wp(2),
  },

  input: {
    flex: 1,
    minHeight: hp(5.5),
    backgroundColor: "#F4F5F7",
    borderWidth: 0,
    borderBottomWidth: 0,
    borderRadius: wp(6),
    paddingHorizontal: wp(4),
    paddingTop: hp(1.2),
    paddingBottom: hp(1.2),
    maxHeight: hp(14),
    fontSize: wp(3.8),
    lineHeight: wp(5.2),
    color: "#000",
    textDecorationLine: "none",
    includeFontPadding: false,
    // underlineColorAndroid: "transparent",
  },

  iconBtn: {
    width: wp(10),
    height: wp(10),
    justifyContent: "center",
    alignItems: "center",
  },

  sendBtn: {
    backgroundColor: COLORS.primary,
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    justifyContent: "center",
    alignItems: "center",
  },

  editBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(3),
    paddingVertical: wp(2),
    backgroundColor: "#f7f7f7",
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  editBarText: {
    flex: 1,
    marginLeft: wp(2),
    fontSize: wp(3.2),
    color: "#333",
    fontFamily: "Poppins_400Regular",
  },
  previewBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f4f4f4",
    padding: wp(2),
    borderRadius: 10,
    margin: wp(2),
  },

  previewText: {
    flex: 1,
    marginLeft: 10,
  },

  recordBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: wp(2),
    backgroundColor: "#fff5f5",
  },

  redDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "red",
    marginRight: 8,
  },
  recordText: {
    color: "red",
    fontWeight: "600",
  },
  modalOverlay: {
    marginBottom:50,
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
  },
  attachMenu: {
    backgroundColor: "#fff",
    padding: wp(10),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    flexDirection: "row",
    justifyContent: "space-around",
  },

  attachItem: {
    alignItems: "center",
    gap: 5,
  },
  recordRow: {
  flexDirection: "row",
  alignItems: "center",
  padding: wp(2),
},
timerPill: {
  flex: 1,
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#FFF5F5",
  borderRadius: wp(6),
  paddingHorizontal: wp(4),
  height: hp(5.5),
  marginHorizontal: wp(1),
},
timerText: {
  fontSize: wp(3.8),
  fontWeight: "600",
  color: "#333",
  minWidth: wp(11),
},
timerHint: {
  flex: 1,
  fontSize: wp(3),
  color: "#777",
  marginLeft: wp(2),
},
});
