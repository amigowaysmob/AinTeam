import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Animated,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { BASE_URL } from "./api/Api";

const API_URL = `${BASE_URL}list-rate-entries`;

// Maps a rate "type" to the fields it needs from the API record
const RATE_CONFIG = {
  board: {
    label: "Board",
    gold: "boardRateGold",
    silver: "boardRateSilver",
    goldTax: "boardRateGoldTax",
    silverTax: "boardRateSilverTax",
    dot: COLORS.accent,
  },
  rtgs: {
    label: "RTGS",
    gold: "rtgsRateGold",
    silver: "rtgsRateSilver",
    goldTax: "rtgsGoldRateTax",
    silverTax: "rtgsRateSilverTax",
    dot: "#4C6EF5",
  },
  cash: {
    label: "Cash",
    gold: "cashRateGold",
    silver: "cashRateSilver",
    goldTax: "cashRateGoldTax",
    silverTax: "cashRateSilverTax",
    dot: "#F5A623",
  },
};

const RateInfo = () => {
  const {t} = useTranslation();
  const cardAnim = useRef(new Animated.Value(0)).current;

  const [rateData, setRateData] = useState(null); // raw record from API
  const [selectedType, setSelectedType] = useState(null); // null | "board" | "rtgs" | "cash"
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchRates = useCallback(
    async ({isRefresh = false} = {}) => {
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      try {
        const res = await axios.post(
          API_URL,
          {},
          {headers: {"Content-Type": "application/json"}},
        );
        const record = res?.data?.data?.[0];
        if (res?.data?.success && record) {
          setRateData(record);
        } else {
          setError(t("rate_fetch_empty") || "No rate data available.");
        }
      } catch (e) {
        setError(
          t("rate_fetch_error") || "Unable to load rates. Pull down to retry.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [t],
  );

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  useEffect(() => {
    cardAnim.setValue(0);
    Animated.timing(cardAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, [selectedType, rateData, cardAnim]);

  const cardOpacity = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const cardTranslateY = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  const fmt = (n) =>
    n === null || n === undefined
      ? "-"
      : Number(n).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

  const onRefresh = () => fetchRates({isRefresh: true});

  // ---------- Loading / error states ----------
  if (loading) {
    return (
      <View style={styles.centerWrap}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (error && !rateData) {
    return (
      <View style={styles.centerWrap}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => fetchRates()}>
          <Text style={styles.retryBtnText}>{t("retry") || "Retry"}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const selected = selectedType ? RATE_CONFIG[selectedType] : null;

  return (
    <ScrollView
      style={styles.wrapper}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{paddingBottom: hp(4)}}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[COLORS.accent]}
        />
      }>
      {selected ? (
        // ---------- Detail view for the selected rate type ----------
        <Animated.View
          style={{
            opacity: cardOpacity,
            transform: [{translateY: cardTranslateY}],
          }}>
          <TouchableOpacity
            style={styles.backRow}
            activeOpacity={0.6}
            onPress={() => setSelectedType(null)}>
            <Text style={styles.backText}>
              {"‹  "}
              {t("back") || "Back"}
            </Text>
          </TouchableOpacity>

          <View style={styles.detailCard}>
            <View style={styles.detailHeaderRow}>
              <View style={[styles.dot, {backgroundColor: selected.dot}]} />
              <Text style={styles.detailTitle}>
                {selected.label} {t("rate") || "Rate"}
              </Text>
            </View>

            <View style={styles.metalRow}>
              <View style={styles.metalBlock}>
                <Text style={styles.metalLabel}>{t("gold") || "Gold"}</Text>
                <Text style={styles.metalValue}>
                  ₹ {fmt(rateData[selected.gold])}
                </Text>
                <Text style={styles.metalTax}>
                  {t("tax") || "Tax"}: {rateData[selected.goldTax] ?? "-"}%
                </Text>
              </View>
              <View style={styles.metalDivider} />
              <View style={styles.metalBlock}>
                <Text style={styles.metalLabel}>{t("silver") || "Silver"}</Text>
                <Text style={styles.metalValue}>
                  ₹ {fmt(rateData[selected.silver])}
                </Text>
                <Text style={styles.metalTax}>
                  {t("tax") || "Tax"}: {rateData[selected.silverTax] ?? "-"}%
                </Text>
              </View>
            </View>

            <View style={styles.updatedRow}>
              <Text style={styles.updatedText}>
                {t("updated_on") || "Updated on"} {rateData?.updatedAt} ·{" "}
                {rateData?.updatedTime}
              </Text>
            </View>
          </View>
        </Animated.View>
      ) : (
        // ---------- Default summary: Board / RTGS / Cash ----------
        <Animated.View
          style={{
            opacity: cardOpacity,
            transform: [{translateY: cardTranslateY}],
          }}>
          <View style={styles.rateCardsContainer}>
            {Object.entries(RATE_CONFIG).map(([key, cfg]) => (
              <TouchableOpacity
                key={key}
                style={styles.rateCard}
                activeOpacity={0.7}
                onPress={() => setSelectedType(key)}>
                <View style={styles.rateCardContent}>
                  <View style={[styles.dot, {backgroundColor: cfg.dot}]} />
                  <Text style={styles.rateLabel}>{cfg.label}</Text>
                  <Text style={styles.rateValue}>
                    ₹ {fmt(rateData?.[cfg.gold])}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      )}

      {/* Notes */}
      {/* <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>{t("note") || "Note"}</Text>
        <View style={styles.noteRow}>
          <Text style={styles.noteBullet}>1.</Text>
          <Text style={styles.noteText}>
            {t("rate_note_1") || "Rate info is updated automatically with date & time."}
          </Text>
        </View>
        <View style={styles.noteRow}>
          <Text style={styles.noteBullet}>2.</Text>
          <Text style={styles.noteText}>
            {t("rate_note_2") || "Tap a rate to see the Gold & Silver breakdown."}
          </Text>
        </View>
      </View> */}
    </ScrollView>
  );
};

export default RateInfo;

const styles = StyleSheet.create({
  wrapper: {flex: 1, paddingHorizontal: wp(4)},
  centerWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: wp(6),
  },
  errorText: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3.4),
    color: COLORS.subtext || "#6B6B6B",
    textAlign: "center",
    marginBottom: hp(1.5),
  },
  retryBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: wp(2),
    paddingHorizontal: wp(6),
    paddingVertical: hp(1.2),
  },
  retryBtnText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.4),
    color: COLORS.white,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: hp(2),
    marginBottom: hp(1.5),
  },
  headerTitle: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(4.6),
    color: COLORS.text || "#1A1A1A",
  },
  headerDate: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3),
    color: COLORS.subtext || "#8A8A8A",
  },
  rateCardsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: hp(0.5),
    gap: wp(2),
  },
  rateCard: {
    flex: 1,
    backgroundColor: COLORS.card || "#FFFFFF",
    borderRadius: wp(2.5),
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(2.5),
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  rateCardContent: {
    alignItems: "center",
    width: "100%",
  },
  dot: {
    width: wp(1.5),
    height: wp(1.5),
    borderRadius: wp(0.75),
    marginBottom: wp(0.8),
  },
  rateLabel: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(2.6),
    color: COLORS.text || "#1A1A1A",
    marginBottom: wp(0.5),
  },
  rateValue: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(3.2),
    color: COLORS.text || "#1A1A1A",
  },
  backRow: {marginBottom: hp(1)},
  backText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.6),
    color: COLORS.accent,
  },
  detailCard: {
    backgroundColor: COLORS.card || "#FFFFFF",
    borderRadius: wp(3),
    padding: wp(4.5),
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
  },
  detailHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(2),
  },
  detailTitle: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(4.2),
    color: COLORS.text || "#1A1A1A",
  },
  metalRow: {flexDirection: "row", alignItems: "center"},
  metalBlock: {flex: 1, alignItems: "center"},
  metalDivider: {
    width: 1,
    height: hp(7),
    backgroundColor: COLORS.border || "#EEEEEE",
  },
  metalLabel: {
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.2),
    color: COLORS.subtext || "#8A8A8A",
    marginBottom: hp(0.4),
  },
  metalValue: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(5),
    color: COLORS.text || "#1A1A1A",
  },
  metalTax: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(2.8),
    color: COLORS.subtext || "#8A8A8A",
    marginTop: hp(0.4),
  },
  updatedRow: {
    marginTop: hp(2.2),
    borderTopWidth: 1,
    borderTopColor: COLORS.border || "#EEEEEE",
    paddingTop: hp(1.2),
  },
  updatedText: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(2.8),
    color: COLORS.subtext || "#8A8A8A",
    textAlign: "center",
  },
  noteCard: {
    backgroundColor: COLORS.subtleBg || "#F7F7F9",
    borderRadius: wp(3),
    padding: wp(4),
    marginTop: hp(2),
  },
  noteTitle: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.4),
    color: COLORS.text || "#1A1A1A",
    marginBottom: hp(0.8),
  },
  noteRow: {flexDirection: "row", marginBottom: hp(0.4)},
  noteBullet: {
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3),
    color: COLORS.subtext || "#8A8A8A",
    width: wp(5),
  },
  noteText: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3),
    color: COLORS.subtext || "#6B6B6B",
    flex: 1,
    lineHeight: wp(4.4),
  },
});
