import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { BlurView } from "expo-blur";
import { ResizeMode, Video } from "expo-av";
import { Audio } from "expo-av";
import * as ScreenCapture from "expo-screen-capture";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";
import { fetchData } from "./api/Api";

const SCREEN_WIDTH = Dimensions.get("window").width;

// ---------- Audio player row ----------
const AudioItem = ({audio}) => {
  const soundRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [positionMillis, setPositionMillis] = useState(0);
  const [durationMillis, setDurationMillis] = useState(0);

  useEffect(() => {
    return () => {
      if (soundRef.current) soundRef.current.unloadAsync();
    };
  }, []);

  const onPlaybackStatusUpdate = (status) => {
    if (!status.isLoaded) return;
    setPositionMillis(status.positionMillis || 0);
    setDurationMillis(status.durationMillis || 0);
    setIsPlaying(status.isPlaying);
    setIsBuffering(status.isBuffering);

    if (status.didJustFinish) {
      setIsPlaying(false);
      soundRef.current?.setPositionAsync(0);
    }
  };

  const togglePlay = async () => {
    try {
      if (!soundRef.current) {
        setIsBuffering(true);
        const {sound} = await Audio.Sound.createAsync(
          {uri: audio.url},
          {shouldPlay: true},
          onPlaybackStatusUpdate,
        );
        soundRef.current = sound;
        return;
      }
      if (isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch (error) {
      console.log("Audio playback error:", error);
      setIsBuffering(false);
    }
  };

  const formatTime = (millis) => {
    if (!millis) return "0:00";
    const totalSeconds = Math.floor(millis / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = durationMillis ? positionMillis / durationMillis : 0;
  const captions = (audio.descriptions || []).filter(Boolean);

  return (
    <View style={styles.audioCard}>
      <Pressable
        style={styles.audioPlayBtn}
        onPress={togglePlay}
        disabled={isBuffering}>
        {isBuffering ? (
          <ActivityIndicator size="small" color="#FFF" />
        ) : (
          <Icon
            name={isPlaying ? "pause" : "play"}
            size={wp(4.5)}
            color="#FFF"
          />
        )}
      </Pressable>

      <View style={{flex: 1, marginLeft: wp(3)}}>
        <Text numberOfLines={1} style={styles.audioName}>
          {audio.originalName || "Audio"}
        </Text>

        <View style={styles.audioProgressTrack}>
          <View
            style={[
              styles.audioProgressFill,
              {width: `${Math.min(progress * 100, 100)}%`},
            ]}
          />
        </View>

        <Text style={styles.audioTime}>
          {formatTime(positionMillis)} / {formatTime(durationMillis)}
        </Text>

        {captions.map((desc, i) => (
          <Text key={i} style={styles.itemCaption}>
            {desc}
          </Text>
        ))}
      </View>
    </View>
  );
};

// ---------- Video thumbnail (tap to open fullscreen player) ----------
const VideoThumb = ({video, onPress}) => {
  const captions = (video.descriptions || []).filter(Boolean);

  return (
    <Pressable style={styles.videoThumbCard} onPress={onPress}>
      <View style={styles.videoThumbPreview}>
        <Icon name="film-outline" size={wp(9)} color="#9CA3AF" />
        <View style={styles.videoPlayOverlay}>
          <Icon name="play" size={wp(5)} color="#FFF" />
        </View>
      </View>
      <View style={{flex: 1, marginLeft: wp(3)}}>
        <Text numberOfLines={1} style={styles.videoName}>
          {video.originalName || "Video"}
        </Text>
        <Text style={styles.videoTapHint}>Tap to play</Text>
        {captions.map((desc, i) => (
          <Text key={i} numberOfLines={2} style={styles.itemCaption}>
            {desc}
          </Text>
        ))}
      </View>
    </Pressable>
  );
};

const TrainingMaterial = () => {
  const navigation = useNavigation();
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [activeImages, setActiveImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [videoPlayerVisible, setVideoPlayerVisible] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState(null);

  // ---- Screenshot / screen-recording protection state ----
  const [isBackgroundBlurred, setIsBackgroundBlurred] = useState(false);
  const [screenshotWarningVisible, setScreenshotWarningVisible] = useState(false);
  const screenshotWarningTimeout = useRef(null);

  const getTrainingMaterials = async () => {
    try {
      setLoading(true);
      setRefreshing(true);

      const response = await fetchData(
        "get-training-materials-for-employee",
        "POST",
        {employeeId: profileDetails?._id},
      );

      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : [];

      setMaterials(list);
    } catch (error) {
      console.log("Training Material API Error:", error);
      setMaterials([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (profileDetails?._id) {
      getTrainingMaterials();
    }
  }, [profileDetails]);

  const onRefresh = () => {
    getTrainingMaterials();
  };

  // ---- Block screenshots/recording while this screen is focused ----
  // Android: makes captures come out black (FLAG_SECURE)
  // iOS: cannot be fully blocked by the OS, so we pair this with detection below
  useFocusEffect(
    useCallback(() => {
      ScreenCapture.preventScreenCaptureAsync();
      return () => {
        ScreenCapture.allowScreenCaptureAsync();
      };
    }, []),
  );

  // ---- Detect screenshots (reliable on iOS; Android has no public event) ----
  useEffect(() => {
    const subscription = ScreenCapture.addScreenshotListener(() => {
      setScreenshotWarningVisible(true);

      Alert.alert(
        "Screenshot Detected",
        "Training material is confidential. Please do not capture or share screenshots of this content.",
        [{text: "OK", onPress: () => setScreenshotWarningVisible(false)}],
      );

      // Auto-hide the blur banner after a few seconds in case the alert is dismissed some other way
      if (screenshotWarningTimeout.current) {
        clearTimeout(screenshotWarningTimeout.current);
      }
      screenshotWarningTimeout.current = setTimeout(() => {
        setScreenshotWarningVisible(false);
      }, 4000);
    });

    return () => {
      subscription.remove();
      if (screenshotWarningTimeout.current) {
        clearTimeout(screenshotWarningTimeout.current);
      }
    };
  }, []);

  // ---- Blur content when app goes to background/app-switcher, so the OS
  // preview thumbnail doesn't expose training material ----
  useEffect(() => {
    const handleAppStateChange = (nextState) => {
      if (nextState === "active") {
        setIsBackgroundBlurred(false);
      } else {
        // "background" or "inactive" (app switcher / control center on iOS)
        setIsBackgroundBlurred(true);
      }
    };

    const sub = AppState.addEventListener("change", handleAppStateChange);
    return () => sub.remove();
  }, []);

  const filteredMaterials = materials.filter((item) => {
    const text = search.toLowerCase();
    if (!text) return true;
    return (
      item?.title?.toLowerCase()?.includes(text) ||
      item?.description?.toLowerCase()?.includes(text) ||
      item?.department?.DepartmentName?.toLowerCase()?.includes(text)
    );
  });

  const openImageViewer = (images, index) => {
    setActiveImages(images);
    setActiveImageIndex(index);
    setImageViewerVisible(true);
  };

  const closeImageViewer = () => {
    setImageViewerVisible(false);
    setActiveImages([]);
    setActiveImageIndex(0);
  };

  const openVideoPlayer = (url) => {
    setActiveVideoUrl(url);
    setVideoPlayerVisible(true);
  };

  const closeVideoPlayer = () => {
    setVideoPlayerVisible(false);
    setActiveVideoUrl(null);
  };

  const renderImagesRow = (images) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{marginTop: hp(1)}}>
      {images.map((img, index) => (
        <Pressable
          key={img.filename || index}
          onPress={() => openImageViewer(images, index)}
          style={styles.imageThumbWrap}>
          <Image source={{uri: img.url}} style={styles.imageThumb} />
          {(img.descriptions || []).filter(Boolean).length > 0 && (
            <View style={styles.imageCaptionDot} />
          )}
        </Pressable>
      ))}
    </ScrollView>
  );

  const renderMaterialCard = ({item}) => {
    const imageCount = item.images?.length || 0;
    const videoCount = item.videos?.length || 0;
    const audioCount = item.audios?.length || 0;

    return (
      <View style={styles.card}>
        {!!item?.department?.DepartmentName && (
          <View style={styles.deptBadge}>
            <Icon
              name="business-outline"
              size={wp(3.2)}
              color={COLORS?.primary}
            />
            <Text style={styles.deptBadgeText}>
              {item.department.DepartmentName}
            </Text>
          </View>
        )}

        <Text style={styles.materialTitle}>{item.title}</Text>

        {!!item.description && (
          <Text style={styles.materialDescription}>{item.description}</Text>
        )}

        {(imageCount > 0 || videoCount > 0 || audioCount > 0) && (
          <View style={styles.chipRow}>
            {imageCount > 0 && (
              <View style={styles.chip}>
                <Icon name="image-outline" size={wp(3.4)} color="#374151" />
                <Text style={styles.chipText}>{imageCount}</Text>
              </View>
            )}
            {videoCount > 0 && (
              <View style={styles.chip}>
                <Icon name="film-outline" size={wp(3.4)} color="#374151" />
                <Text style={styles.chipText}>{videoCount}</Text>
              </View>
            )}
            {audioCount > 0 && (
              <View style={styles.chip}>
                <Icon
                  name="musical-notes-outline"
                  size={wp(3.4)}
                  color="#374151"
                />
                <Text style={styles.chipText}>{audioCount}</Text>
              </View>
            )}
          </View>
        )}

        {imageCount > 0 && (
          <>
            <View style={styles.sectionDivider} />
            <Text style={styles.sectionLabel}>Images</Text>
            {renderImagesRow(item.images)}
          </>
        )}

        {videoCount > 0 && (
          <>
            <View style={styles.sectionDivider} />
            <Text style={styles.sectionLabel}>Videos</Text>
            {item.videos.map((video, i) => (
              <VideoThumb
                key={video.filename || i}
                video={video}
                onPress={() => openVideoPlayer(video.url)}
              />
            ))}
          </>
        )}

        {audioCount > 0 && (
          <>
            <View style={styles.sectionDivider} />
            <Text style={styles.sectionLabel}>Audio</Text>
            {item.audios.map((audio, i) => (
              <AudioItem key={audio.filename || i} audio={audio} />
            ))}
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <CommonHeader
        title="Training Material"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />

      <View style={styles.searchWrap}>
        <Icon
          name="search-outline"
          size={wp(4.5)}
          color="#9CA3AF"
          style={{marginRight: wp(2)}}
        />
        <TextInput
          placeholder="Search training material..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      {loading && !refreshing && materials.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredMaterials}
          keyExtractor={(item) => item._id}
          renderItem={renderMaterialCard}
          contentContainerStyle={{padding: wp(4), paddingBottom: hp(6)}}
          ItemSeparatorComponent={() => <View style={{height: hp(1.5)}} />}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Icon name="school-outline" size={wp(14)} color="#D1D5DB" />
              <Text style={styles.emptyText}>
                {search
                  ? "No matching training material found"
                  : "No Training Materials Available"}
              </Text>
            </View>
          }
        />
      )}

      {/* Fullscreen image viewer */}
      <Modal
        transparent
        visible={imageViewerVisible}
        animationType="fade"
        onRequestClose={closeImageViewer}>
        <View style={styles.viewerOverlay}>
          <Pressable style={styles.viewerCloseBtn} onPress={closeImageViewer}>
            <Icon name="close" size={wp(6)} color="#FFF" />
          </Pressable>

          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentOffset={{x: activeImageIndex * SCREEN_WIDTH, y: 0}}>
            {activeImages.map((img, index) => (
              <View key={img.filename || index} style={styles.viewerPage}>
                <Image
                  source={{uri: img.url}}
                  style={styles.viewerImage}
                  resizeMode="contain"
                />
                {(img.descriptions || []).filter(Boolean).map((desc, i) => (
                  <Text key={i} style={styles.viewerCaption}>
                    {desc}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>

          {activeImages.length > 1 && (
            <Text style={styles.viewerCounter}>
              {activeImageIndex + 1} / {activeImages.length}
            </Text>
          )}
        </View>
      </Modal>

      {/* Fullscreen video player */}
      <Modal
        transparent
        visible={videoPlayerVisible}
        animationType="fade"
        onRequestClose={closeVideoPlayer}>
        <View style={styles.viewerOverlay}>
          <Pressable style={styles.viewerCloseBtn} onPress={closeVideoPlayer}>
            <Icon name="close" size={wp(6)} color="#FFF" />
          </Pressable>

          {activeVideoUrl && (
            <Video
              source={{uri: activeVideoUrl}}
              style={styles.fullscreenVideo}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay
            />
          )}
        </View>
      </Modal>

      {/* Blur overlay: shown when app is backgrounded/switcher is open,
          protecting the OS preview thumbnail from exposing content */}
      {isBackgroundBlurred && (
        <BlurView intensity={90} tint="light" style={styles.fullScreenBlur}>
          <Icon name="lock-closed" size={wp(10)} color={COLORS.primary} />
          <Text style={styles.blurLabel}>Training Material Protected</Text>
        </BlurView>
      )}

      {/* Screenshot warning banner: shown briefly right after a detected screenshot */}
      {screenshotWarningVisible && (
        <View style={styles.screenshotWarningBanner}>
          <Icon name="warning" size={wp(5)} color="#FFF" />
          <Text style={styles.screenshotWarningText}>
            Screenshots of this content are not permitted
          </Text>
        </View>
      )}
    </View>
  );
};

export default TrainingMaterial;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: "#F8FAFC"},
  loaderContainer: {flex: 1, justifyContent: "center", alignItems: "center"},

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    margin: wp(4),
    marginBottom: hp(1),
    backgroundColor: "#FFF",
    borderRadius: wp(3),
    paddingHorizontal: wp(4),
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    paddingVertical: hp(1.4),
    fontSize: wp(3.5),
    color: "#111827",
  },

  card: {
    backgroundColor: "#FFF",
    borderRadius: wp(3.5),
    padding: wp(4),
    elevation: 2,
  },

  deptBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: COLORS?.primary + "15",
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
    marginBottom: hp(1),
  },
  deptBadgeText: {
    marginLeft: wp(1.2),
    fontSize: wp(2.8),
    fontWeight: "700",
    color: COLORS?.primary,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  materialTitle: {
    fontSize: wp(4.3),
    fontWeight: "700",
    color: "#111827",
  },
  materialDescription: {
    marginTop: hp(1),
    fontSize: wp(3.4),
    color: "#4B5563",
    lineHeight: hp(2.4),
  },

  chipRow: {
    flexDirection: "row",
    marginTop: hp(1.2),
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
    marginRight: wp(2),
  },
  chipText: {
    marginLeft: wp(1.2),
    fontSize: wp(3),
    fontWeight: "600",
    color: "#374151",
  },

  sectionDivider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginTop: hp(1.6),
  },
  sectionLabel: {
    marginTop: hp(1.2),
    marginBottom: hp(0.6),
    fontSize: wp(3.1),
    fontWeight: "700",
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  imageThumbWrap: {
    marginRight: wp(2.5),
    position: "relative",
  },
  imageThumb: {
    width: wp(22),
    height: wp(22),
    borderRadius: wp(2.5),
    backgroundColor: "#F3F4F6",
  },
  imageCaptionDot: {
    position: "absolute",
    top: wp(1.2),
    right: wp(1.2),
    width: wp(2.2),
    height: wp(2.2),
    borderRadius: wp(1.1),
    backgroundColor: COLORS?.primary,
    borderWidth: 1,
    borderColor: "#FFF",
  },

  videoThumbCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: wp(2.5),
    padding: wp(2.5),
    marginBottom: hp(1),
  },
  videoThumbPreview: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(2),
    backgroundColor: "#1F2937",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  videoPlayOverlay: {
    position: "absolute",
    width: wp(6.5),
    height: wp(6.5),
    borderRadius: wp(3.25),
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  videoName: {
    fontSize: wp(3.3),
    fontWeight: "600",
    color: "#111827",
  },
  videoTapHint: {
    fontSize: wp(2.7),
    color: "#9CA3AF",
    marginTop: hp(0.2),
  },

  audioCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: wp(2.5),
    padding: wp(3),
    marginBottom: hp(1),
  },
  audioPlayBtn: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  audioName: {
    fontSize: wp(3.3),
    fontWeight: "600",
    color: "#111827",
  },
  audioProgressTrack: {
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    marginTop: hp(0.7),
    overflow: "hidden",
  },
  audioProgressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
  },
  audioTime: {
    fontSize: wp(2.6),
    color: "#9CA3AF",
    marginTop: hp(0.3),
  },

  itemCaption: {
    marginTop: hp(0.4),
    fontSize: wp(2.9),
    color: "#6B7280",
    fontStyle: "italic",
  },

  emptyWrap: {
    alignItems: "center",
    marginTop: hp(10),
  },
  emptyText: {
    marginTop: hp(1.5),
    color: "#9CA3AF",
    fontSize: wp(3.4),
    textAlign: "center",
    paddingHorizontal: wp(10),
  },

  viewerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
  },
  viewerCloseBtn: {
    position: "absolute",
    top: hp(5),
    right: wp(5),
    zIndex: 10,
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  viewerPage: {
    width: SCREEN_WIDTH,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: wp(4),
  },
  viewerImage: {
    width: SCREEN_WIDTH - wp(8),
    height: hp(60),
  },
  viewerCaption: {
    color: "#FFF",
    fontSize: wp(3.4),
    marginTop: hp(2),
    textAlign: "center",
    paddingHorizontal: wp(4),
  },
  viewerCounter: {
    position: "absolute",
    bottom: hp(5),
    alignSelf: "center",
    color: "#FFF",
    fontSize: wp(3.2),
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.5),
    borderRadius: wp(3),
  },

  fullscreenVideo: {
    width: SCREEN_WIDTH,
    height: hp(35),
    alignSelf: "center",
  },

  // ---- Screenshot / screen-recording protection ----
  fullScreenBlur: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  blurLabel: {
    marginTop: hp(1.5),
    fontSize: wp(3.6),
    fontWeight: "700",
    color: "#111827",
  },
  screenshotWarningBanner: {
    position: "absolute",
    top: hp(2),
    left: wp(4),
    right: wp(4),
    backgroundColor: "#DC2626",
    borderRadius: wp(3),
    paddingVertical: hp(1.4),
    paddingHorizontal: wp(4),
    flexDirection: "row",
    alignItems: "center",
    elevation: 6,
    zIndex: 1000,
  },
  screenshotWarningText: {
    marginLeft: wp(2.5),
    color: "#FFF",
    fontWeight: "600",
    fontSize: wp(3.3),
    flex: 1,
  },
});