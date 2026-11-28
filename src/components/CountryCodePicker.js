import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";

// ISO code -> emoji flag (IN -> 🇮🇳). No API call needed.
const getFlag = (iso) =>
  /^[A-Za-z]{2}$/.test(iso || "")
    ? String.fromCodePoint(
        ...iso.toUpperCase().split("").map((c) => 127397 + c.charCodeAt(0)),
      )
    : "🏳️";

// Shown only until the API responds
export const STATIC_CODES = [
  { id: "IN", name: "India", code: "+91", phoneLength: 10 },
  { id: "AE", name: "United Arab Emirates", code: "+971", phoneLength: 9 },
  { id: "SG", name: "Singapore", code: "+65", phoneLength: 8 },
  { id: "US", name: "United States", code: "+1", phoneLength: 10 },
];

// API item -> our shape
const normalize = (item, i) => {
  const raw = String(item?.dial_code ?? "").trim();
  if (!raw) return null;
  return {
    id: String(item?.iso ?? i),
    name: item?.name ?? raw,
    code: raw.startsWith("+") ? raw : `+${raw}`,
    phoneLength: item?.phone_length ?? null,
  };
};

export default function CountryCodePicker({ value, onChange }) {
  const [list, setList] = useState(STATIC_CODES);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [kbHeight, setKbHeight] = useState(0);
  const { height: screenH } = useWindowDimensions();

  // Load countries from API
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // Postman uses GET ?url=app-countries-list. If your fetchData builds the
        // URL differently, only change the method/endpoint here.
        const res = await fetchData("app-countries-list", "GET");
        const items = Array.isArray(res?.data) ? res.data : [];
        const mapped = items.map(normalize).filter(Boolean);
        if (alive && mapped.length > 0) setList(mapped);
      } catch (e) {
        console.log("Country codes error:", e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Track keyboard height so the sheet sits above it
  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const s = Keyboard.addListener(showEvt, (e) => setKbHeight(e.endCoordinates.height));
    const h = Keyboard.addListener(hideEvt, () => setKbHeight(0));
    return () => {
      s.remove();
      h.remove();
    };
  }, []);

  const selected = value || list[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace("+", "");
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.replace("+", "").includes(q) ||
        c.id.toLowerCase() === q,
    );
  }, [list, query]);

  const closeModal = () => {
    Keyboard.dismiss();
    setOpen(false);
    setQuery("");
  };

  const pick = (item) => {
    onChange?.(item);
    closeModal();
  };

  // Fixed height (never changes while typing); only shrinks if keyboard needs room
  const baseHeight = screenH * 0.75;
  const sheetHeight = kbHeight
    ? Math.min(baseHeight, screenH - kbHeight - hp(6))
    : baseHeight;

  return (
    <>
      <TouchableOpacity style={styles.btn} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Text style={styles.flag}>{getFlag(selected?.id)}</Text>
        <Text style={styles.btnText}>{selected?.code}</Text>
        <Icon name="chevron-down" size={wp(4)} color="#333" />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closeModal}>
        <View style={styles.overlay}>
          {/* tap outside to close */}
          <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={closeModal} />

          <View style={[styles.sheet, { height: sheetHeight, marginBottom: kbHeight }]}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select country</Text>
              <TouchableOpacity onPress={closeModal} hitSlop={10}>
                <Icon name="close" size={wp(6)} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Icon name="search" size={wp(4.5)} color="#999" />
              <TextInput
                style={styles.search}
                placeholder="Search country or code"
                placeholderTextColor="#999"
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery("")} hitSlop={10}>
                  <Icon name="close-circle" size={wp(4.5)} color="#999" />
                </TouchableOpacity>
              )}
            </View>

            {loading && list === STATIC_CODES && (
              <ActivityIndicator color={COLORS.primary} style={{ marginVertical: hp(1) }} />
            )}

            <FlatList
              style={styles.list}
              data={filtered}
              keyExtractor={(item, i) => `${item.id}-${i}`}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              initialNumToRender={20}
              ListEmptyComponent={
                <Text style={styles.empty}>No country found</Text>
              }
              renderItem={({ item }) => {
                const isSelected = selected?.id === item.id;
                return (
                  <TouchableOpacity
                    style={[styles.row, isSelected && styles.rowSelected]}
                    onPress={() => pick(item)}
                    activeOpacity={0.7}>
                    <Text style={styles.rowFlag}>{getFlag(item.id)}</Text>
                    <Text style={styles.rowCode} numberOfLines={1}>
                      {item.code}
                    </Text>
                    <Text style={styles.rowName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    {isSelected && (
                      <Icon name="checkmark" size={wp(5)} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(1.5),
    paddingHorizontal: wp(3),
    height: hp(6),
    borderRightWidth: 1,
    borderRightColor: "#ddd",
  },
  flag: { fontSize: wp(5) },
  btnText: { fontSize: wp(3.8), fontFamily: "Poppins_500Medium", color: "#333" },

  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    padding: wp(4),
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp(1),
  },
  sheetTitle: { fontSize: wp(4.2), fontFamily: "Poppins_600SemiBold", color: "#333" },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(2),
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: wp(2),
    paddingHorizontal: wp(3),
    height: hp(5.5),
    marginBottom: hp(1),
  },
  search: { flex: 1, color: "#333", paddingVertical: 0 },

  list: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp(1.4),
    paddingHorizontal: wp(1),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary + "15",
  },
  rowSelected: { backgroundColor: COLORS.primary + "10", borderRadius: wp(2) },
  rowFlag: { fontSize: wp(6), width: wp(10) },
  rowCode: {
    width: wp(17),                // fixed width so +1684 never wraps
    fontSize: wp(3.6),
    fontFamily: "Poppins_500Medium",
    color: COLORS.primary,
  },
  rowName: { flex: 1, fontSize: wp(3.6), fontFamily: "Poppins_500Medium", color: "#333" },
  empty: {
    textAlign: "center",
    color: "#999",
    marginTop: hp(4),
    fontFamily: "Poppins_500Medium",
  },
});