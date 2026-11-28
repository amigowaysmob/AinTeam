import { useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import ChatHeader from "./ChatHeader";
import { getExternalChats } from "./externalChatService";

const GOLD = "#F8D98B";

const formatTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  const y = new Date();
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${String(d.getFullYear()).slice(-2)}`;
};

const Avatar = ({ uri }) => {
  const [failed, setFailed] = useState(false);
  if (uri && !failed) {
    return (
      <Image source={{ uri }} style={styles.avatar} onError={() => setFailed(true)} />
    );
  }
  return (
    <View style={[styles.avatar, styles.avatarFallback]}>
      <Icon name="person" size={wp(5.5)} color="#fff" />
    </View>
  );
};

const ExternalChat = () => {
  const navigation = useNavigation();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | unread

  const load = useCallback(async () => {
    try {
      setChats(await getExternalChats());
    } catch (e) {
      console.warn("External chat load error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unreadCount = useMemo(
    () => chats.filter((c) => c.unread > 0).length,
    [chats],
  );

  const data = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chats.filter((c) => {
      if (filter === "unread" && c.unread === 0) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [chats, search, filter]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onPress={() =>
        // TODO: change to your external conversation screen route
        navigation.navigate("ExternalChatConvoScreen", {
          conversationId: item.id,
          name: item.name,
          photo: item.photo,
        })
      }>
      <Avatar uri={item.photo} />
      <View style={styles.rowText}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.msg} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={[styles.time, item.unread > 0 && { color: COLORS.primary }]}>
          {formatTime(item.time)}
        </Text>
        {item.unread > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.unread}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F7F5F2" }}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ChatHeader
        title="Chat"
        showBackButton={false}
        variant="maroon"
        rightButtonLabel="Internal Chat"
        onRightButtonPress={() => navigation.goBack()}
      />

      {/* Search */}
      <View style={styles.searchBox}>
        <Icon name="search-outline" size={wp(4.5)} color="#555" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search chats..."
          placeholderTextColor="#777"
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Icon name="close-circle" size={wp(4.5)} color="#999" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter chips */}
      <View style={styles.chips}>
        <TouchableOpacity
          style={[styles.chip, filter === "all" && styles.chipActive]}
          onPress={() => setFilter("all")}>
          <Text style={[styles.chipText, filter === "all" && styles.chipTextActive]}>All</Text>
          <View style={[styles.chipBadge, filter === "all" && { backgroundColor: "#fff" }]}>
            <Text style={[styles.chipBadgeText, filter === "all" && { color: COLORS.primary }]}>
              {chats.length}
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filter === "unread" && styles.chipActive]}
          onPress={() => setFilter("unread")}>
          <Text style={[styles.chipText, filter === "unread" && styles.chipTextActive]}>Unread</Text>
          <View style={[styles.chipBadge, { backgroundColor: GOLD }]}>
            <Text style={[styles.chipBadgeText, { color: COLORS.primary }]}>{unreadCount}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* List */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: hp(5) }} color={COLORS.primary} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: hp(12) }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={<Text style={styles.empty}>No chats found</Text>}
        />
      )}
    </View>
  );
};

export default ExternalChat;

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: wp(2),
    marginHorizontal: wp(4),
    marginTop: hp(1.5),
    paddingHorizontal: wp(3),
    height: hp(5.5),
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  searchInput: {
    flex: 1,
    marginLeft: wp(2),
    fontSize: wp(3.4),
    fontFamily: "Poppins_500Medium",
    color: "#222",
    paddingVertical: 0,
  },
  chips: { flexDirection: "row", marginHorizontal: wp(4), marginVertical: hp(1.4) },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: wp(1.5),
    borderWidth: 1,
    borderColor: "#DDD",
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    marginRight: wp(2.5),
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: wp(3), fontFamily: "Poppins_500Medium", color: "#333" },
  chipTextActive: { color: "#fff" },
  chipBadge: {
    minWidth: wp(4.5),
    height: wp(4.5),
    borderRadius: wp(2.25),
    backgroundColor: "#EEE",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: wp(1.5),
    paddingHorizontal: wp(1),
  },
  chipBadgeText: { fontSize: wp(2.6), fontFamily: "Poppins_600SemiBold", color: "#333" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.4),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#D9D9D9",
  },
  avatar: { width: wp(10), height: wp(10), borderRadius: wp(5) },
  avatarFallback: {
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: { flex: 1, marginLeft: wp(3) },
  name: { fontSize: wp(3.6), fontFamily: "Poppins_600SemiBold", color: "#222" },
  msg: { fontSize: wp(3), fontFamily: "Poppins_500Medium", color: "#555", marginTop: hp(0.2) },
  rowRight: { alignItems: "flex-end", marginLeft: wp(2) },
  time: { fontSize: wp(2.8), fontFamily: "Poppins_500Medium", color: "#777" },
  badge: {
    minWidth: wp(5),
    height: wp(5),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: hp(0.5),
    paddingHorizontal: wp(1),
  },
  badgeText: { color: "#fff", fontSize: wp(2.6), fontFamily: "Poppins_600SemiBold" },
  empty: {
    textAlign: "center",
    marginTop: hp(6),
    color: "#888",
    fontFamily: "Poppins_500Medium",
  },
});