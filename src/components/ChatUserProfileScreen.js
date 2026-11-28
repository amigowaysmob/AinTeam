import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import CommonHeader from "./CommonHeader";
import { fetchData } from "./api/Api";

const ChatProfileScreen = ({route}) => {
  const navigation = useNavigation();
  const {userData} = route?.params || {};
  console.log(userData, "jfghjuh");

  const [modalVisible, setModalVisible] = useState(false);
  const [muted, setMuted] = useState(false);
  const [conversationInfo, setConversationInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  const IMAGE_BASE_URL = "https://icspro.in";

  const normalizeImageUrl = (value) => {
    if (!value) return "";

    const cleanedValue = String(value).trim();
    if (!cleanedValue) return "";

    if (/^https?:\/\//i.test(cleanedValue)) {
      return cleanedValue;
    }

    if (cleanedValue.startsWith("/")) {
      return `${IMAGE_BASE_URL}${cleanedValue}`;
    }

    return `${IMAGE_BASE_URL}/${cleanedValue}`;
  };

  useEffect(() => {
    if (
      userData?.conversationId &&
      profileDetails?.companyId &&
      profileDetails?.id
    ) {
      getUserConvoDetails();
    }
  }, [userData, profileDetails]);

  const getUserConvoDetails = async () => {
    try {
      setLoading(true);

      const response = await fetchData("chat-conversation-info", "POST", {
        companyId: profileDetails?.companyId,
        userId: profileDetails?.id,
        conversationId: userData?.conversationId,
      });

      if (response?.success) {
        setConversationInfo(response.info);
        console.log("responce info",JSON.stringify(response.info,null,2))
      }
    } catch (error) {
      console.log("chat-conversation-info error", error);
    } finally {
      setLoading(false);
    }
  };

  const Skeleton = ({style}) => <View style={[styles.skeleton, style]} />;

  const ProfileSkeleton = () => (
    <View style={styles.profileCard}>
      <Skeleton style={styles.avatar} />

      <Skeleton
        style={{
          width: wp(35),
          height: hp(2.5),
          marginTop: hp(2),
        }}
      />

      <Skeleton
        style={{
          width: wp(25),
          height: hp(2),
          marginTop: hp(1),
        }}
      />

      <Skeleton
        style={{
          width: wp(30),
          height: hp(2),
          marginTop: hp(1),
        }}
      />
    </View>
  );

  const members = conversationInfo?.members || [];
  const groupImg = require("../../assets/kasempAppIcon.jpg");

  const isGroup = conversationInfo?.type === "group" && members.length > 0;

  const firstMember = members?.[0];

  const profile = {
    name: conversationInfo?.name || firstMember?.name || "Unknown",

    phone: firstMember?.mobileNumber || "No phone number",

    email: firstMember?.email || "",

    about: isGroup
      ? `${members.length} members`
      : firstMember?.designation ||
        firstMember?.role ||
        (firstMember?.online ? "Online" : "Offline"),

    mediaCount: conversationInfo?.mediaCount || 0,

    fileCount: conversationInfo?.fileCount || 0,

    avatar: userData?.avatar,
  };

  const MenuItem = ({icon, title, subtitle, nav, onPress, allowNav = true}) => (
    <TouchableOpacity
      disabled={!allowNav}
      style={[
        styles.menuItem,
        !allowNav && {
          opacity: 0.5,
        },
      ]}
      onPress={() => {
        if (onPress) {
          onPress();
        } else if (nav) {
          navigation.navigate(nav, {
            userData,
          });
        }
      }}>
      <Ionicons name={icon} size={22} color="#54656F" />

      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>

        {subtitle ? <Text style={styles.menuSubtitle}>{subtitle}</Text> : null}
      </View>

      <Ionicons name="chevron-forward" size={wp(4)} color="#999" />
    </TouchableOpacity>
  );
  const {showToast} = useToast();

  const handleToggleMute = async () => {
    try {
      setLoading(true);

      const newMuteStatus = !muted;

      const response = await fetchData("chat-toggle-mute", "POST", {
        userId: profileDetails?.id,
        conversationId: userData?.conversationId,
        mute: newMuteStatus,
      });

      if (response?.success) {
        setMuted(response?.muted);

        showToast(
          response?.message ||
            (response?.muted ? "Notifications muted" : "Notifications unmuted"),
          "success",
        );
      } else {
        showToast(response?.message || "Something went wrong", "error");
      }
    } catch (error) {
      console.log("chat-toggle-mute error", error);
      showToast("Unable to update notification settings", "error");
    } finally {
      setLoading(false);
      setModalVisible(false);
    }
  };

  const handleConfirmMute = async () => {
    try {
      setLoading(true);
      const response = await fetchData("chat-toggle-mute", "POST", {
        userId: profileDetails?.id,
        conversationId: userData?.conversationId,
        mute: muted,
      });
      if (response?.success) {
        console.log(response, "responseresponse");
        getUserConvoDetails();
        setLoading(false);
        setMuted(response?.muted);
        showToast(response?.message, "success");
      } else {
        showToast(response?.message, "error");
      }
    } catch (error) {
      console.log("chat-conversation-info error", error);
    } finally {
      setLoading(false);
      setModalVisible(false);
    }
  };
  const handleUnmute = () => {
    setMuted(false);
    setModalVisible(false);
  };
  return (
    <>
      <CommonHeader title="Profile" onBackPress={() => navigation.goBack()} />

      <View style={styles.container}>
        <View style={styles.headerBg} />

        {loading ? (
          <ProfileSkeleton />
        ) : (
          <View style={styles.profileCard}>
            <Image
  source={
    isGroup
      ? require("../../assets/images/ain-app.jpg")
      : { uri: profile.avatar }
  }
              defaultSource={require("../../assets/images/ain-app-icon.png")}
             
              style={[
                styles.avatar,
                !isGroup && {
                  width: wp(80),
                  height: hp(40),
                  resizeMode: "contain",
                },
              ]}
            />
            <Text style={styles.name}>{profile.name}</Text>
            {isGroup ? (
              <Text style={styles.phone}>{members.length} members</Text>
            ) : (
              <>
                <Text style={styles.phone}>{profile.phone}</Text>
                {profile.email ? (
                  <Text style={styles.phone}>{profile.email}</Text>
                ) : null}
              </>
            )}

            <Text style={styles.about}>{muted ? "Muted" : profile.about}</Text>
          </View>
        )}

        <View style={styles.section}>
          <MenuItem
            icon="image-outline"
            title="Media Shared"
            subtitle={`${profile.mediaCount} Media`}
            nav="MediaSharedScreen"
            allowNav={profile.mediaCount > 0}
          />

          <MenuItem
            icon="document-outline"
            title="Documents Shared"
            subtitle={`${profile.fileCount} Files`}
            nav="DocsSharedScreen"
            allowNav={profile.fileCount > 0}
          />

          <MenuItem
            icon={muted ? "notifications" : "notifications-off-outline"}
            title={muted ? "Unmute Notifications" : "Mute Notifications"}
            subtitle={muted ? "Notifications are muted" : "Tap to mute"}
            onPress={() => setModalVisible(true)}
          />
        </View>

        {isGroup && (
          <View style={styles.memberContainer}>
            <Text style={styles.groupHeaderText}>
              Members ({members.length})
            </Text>
            <FlatList
              data={members}
              keyExtractor={(item, index) => item?._id || index.toString()}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: hp(10),
              }}
              renderItem={({item}) => (
                <View style={styles.groupItem}>
                  <Image
                    source={{
                      uri: normalizeImageUrl(item?.photoUrl),
                    }}
                    defaultSource={require("../../assets/KASEmpLogo.png")}
                    style={styles.memberImage}
                  />

                  <View style={{flex: 1}}>
                    <Text style={styles.groupName}>{item.name}</Text>

                    <Text style={styles.groupMembers}>
                      {item.designation || item.role || "Employee"}
                    </Text>
                  </View>

                  {item.online && <View style={styles.onlineDot} />}
                </View>
              )}
            />
          </View>
        )}
      </View>
      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {muted ? "Unmute Notifications?" : "Mute Notifications?"}
            </Text>

            <Text style={styles.modalText}>
              {muted
                ? "You will start receiving notifications again."
                : "You will stop receiving notifications from this chat."}
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.btn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, styles.confirmBtn]}
                onPress={handleToggleMute}>
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ChatProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary + "12",
  },
  headerBg: {
    height: hp(12),
    backgroundColor: COLORS.primary,
  },
  skeleton: {
    backgroundColor: "#E2E3E5",
  },
  profileCard: {
    backgroundColor: "#fff",
    marginHorizontal: wp(4),
    marginTop: -hp(11),
    borderRadius: wp(5),
    alignItems: "center",
    paddingVertical: hp(1),
    paddingHorizontal: wp(5),
    elevation: 5,
  },
  avatar: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(10),
    borderWidth: wp(0.5),
    borderColor: COLORS?.primary,
  },
  name: {
    fontSize: wp(4),
    fontWeight: "700",
    color: "#111B21",
    marginTop: hp(1),
  },
  phone: {
    fontSize: wp(3.6),
    color: "#667781",
    marginTop: 3,
  },
  about: {
    fontSize: wp(3.5),
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: "600",
  },
  section: {
    backgroundColor: "#fff",
    marginTop: hp(1.5),
    marginHorizontal: wp(4),
    borderRadius: wp(1),
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1),
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  menuContent: {
    flex: 1,
    marginLeft: wp(3),
  },
  menuTitle: {
    fontSize: wp(4),
    color: "#111B21",
    fontWeight: "500",
  },
  menuSubtitle: {
    fontSize: wp(3.2),
    color: "#667781",
  },
  memberContainer: {
    backgroundColor: "#fff",
    marginTop: hp(1.5),
    marginHorizontal: wp(4),
    borderRadius: wp(4),
    height: hp(45),
    overflow: "hidden",
  },
  groupHeaderText: {
    fontSize: wp(4),
    fontWeight: "700",
    color: "#111B21",
    padding: wp(4),
  },
  groupItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.2),
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },

  memberImage: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5.5),
    borderWidth: wp(0.1),
    backgroundColor: COLORS?.primary + 20,
  },

  groupName: {
    fontSize: wp(3.6),
    fontWeight: "600",
    color: "#111B21",
    marginLeft: wp(3),
  },

  groupMembers: {
    fontSize: wp(3),
    color: "#667781",
    marginLeft: wp(3),
    marginTop: 2,
  },

  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "green",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: wp(4),
    padding: wp(5),
  },

  modalTitle: {
    fontSize: wp(4.5),

    fontWeight: "700",
  },

  modalText: {
    marginVertical: hp(2),

    color: "#667781",
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  btn: {
    paddingVertical: hp(1),
    paddingHorizontal: wp(4),
    borderRadius: wp(2),

    marginLeft: wp(2),
  },
  cancelBtn: {
    backgroundColor: "#eee",
  },
  confirmBtn: {
    backgroundColor: COLORS.primary,
  },
  cancelText: {
    color: "#333",
    fontWeight: "600",
  },
  confirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});
