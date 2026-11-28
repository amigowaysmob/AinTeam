import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { BASE_URL } from "./api/Api";
import CommonHeader from "./CommonHeader";
import RateInfo from "./RateInfo";

const API_URL = `${BASE_URL}list-rate-entries`;
const CALC_API_URL = `${BASE_URL}calculate-product-info`;

const toNum = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const RateCalculation = ({rateInfo}) => {
  const {t} = useTranslation();
  const navigation = useNavigation();

  const [rateData, setRateData] = useState(null);
  const [rateType, setRateType] = useState("cash"); // "cash" | "rtgs"
  const [tagType, setTagType] = useState("tag"); // "tag" | "nontag"

  // ---- Purchase (P.V) ----
  const [proWtP, setProWtP] = useState("");
  const [pchTch, setPchTch] = useState("");
  const [rateP, setRateP] = useState("");
  const [ocP, setOcP] = useState("");

  // ---- Sales (S.V) ----
  const [proWtS, setProWtS] = useState("");
  const [wastage, setWastage] = useState("");
  const [boardRate, setBoardRate] = useState("");
  const [mc, setMc] = useState("");

  // Fetch rate data on mount
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await axios.post(
          API_URL,
          {},
          {headers: {"Content-Type": "application/json"}},
        );
        if (res?.data?.success && res?.data?.data?.[0]) {
          const rateRecord = res.data.data[0];
          setRateData(rateRecord);
          // Auto-fill board rate (read-only)
          setBoardRate(String(rateRecord.boardRateGold || ""));
          // Auto-fill rate based on rateType
          setRateP(String(rateRecord.cashRateGold || ""));
        }
      } catch (err) {
        console.log("Error fetching rates:", err);
      }
    };
    fetchRates();
  }, []);

  // Update rateP when rateType changes
  useEffect(() => {
    if (!rateData) return;
    if (rateType === "cash") {
      setRateP(String(rateData.cashRateGold || ""));
    } else if (rateType === "rtgs") {
      setRateP(String(rateData.rtgsRateGold || ""));
    }
  }, [rateType, rateData]);

  // ---- Result state from API ----
  const [result, setResult] = useState(null);
  const [calculating, setCalculating] = useState(false);

  // Calculate using API
  const handleCalculate = async () => {
    setCalculating(true);
    try {
      const payload = {};

      // Build Purchase Value object if any field is filled
      if (proWtP || pchTch || rateP || ocP) {
        payload.pv = {
          proWt: toNum(proWtP),
          pchTch: toNum(pchTch),
          rate: toNum(rateP),
          oc: toNum(ocP),
        };
      }

      // Build Sales Value object if any field is filled
      if (proWtS || wastage || boardRate || mc) {
        payload.sv = {
          proWt: toNum(proWtS),
          wst: toNum(wastage),
          boardRate: toNum(boardRate),
          mc: toNum(mc),
        };
      }

      if (!payload.pv && !payload.sv) {
        alert("Please fill at least one section (Purchase or Sales)");
        setCalculating(false);
        return;
      }

      const res = await axios.post(CALC_API_URL, payload, {
        headers: {"Content-Type": "application/json"},
      });
      console.log(res.data, "test123");

      if (res?.data?.status) {
        setResult(res.data.data);
      } else {
        alert("Calculation failed");
      }
    } catch (err) {
      console.log("Calculation Error:", err);
      alert("Error: " + (err.response?.data?.message || err.message));
    } finally {
      setCalculating(false);
    }
  };

  const fmt = (n) =>
    (n || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <CommonHeader
        title={t("product_info") || "Product Info"}
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      <ScrollView
        style={styles.wrapper}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: hp(4)}}
        keyboardShouldPersistTaps="handled">
        <RateInfo />
        {/* Rate type toggle */}
        <View style={styles.toggleRow}>
          {[
            {key: "cash", label: t("cash_rate") || "Cash Rate"},
            {key: "rtgs", label: t("rtgs_rate") || "RTGS Rate"},
          ].map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={styles.toggleOption}
              activeOpacity={0.7}
              onPress={() => setRateType(opt.key)}>
              <View
                style={[
                  styles.radio,
                  rateType === opt.key && styles.radioActive,
                ]}>
                {rateType === opt.key && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.toggleLabel}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {/* {rateData && (
          <Text style={styles.rateInfo}>
            {rateType === "cash"
              ? t("current_rate") || `Current Cash Rate: ₹${rateData.cashRateGold}`
              : t("current_rate") || `Current RTGS Rate: ₹${rateData.rtgsRateGold}`}
          </Text>
        )} */}

        {/* Tag type toggle */}
        <View style={[styles.toggleRow, {marginBottom: hp(2)}]}>
          {[
            {key: "tag", label: t("tag") || "Tag"},
            {key: "nontag", label: t("non_tag") || "Non Tag"},
          ].map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={styles.toggleOption}
              activeOpacity={0.7}
              onPress={() => setTagType(opt.key)}>
              <View
                style={[
                  styles.radio,
                  tagType === opt.key && styles.radioActive,
                ]}>
                {tagType === opt.key && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.toggleLabel}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Purchase card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            {t("purchase_value") || "Purchase (P.V)"}
          </Text>

          <View style={styles.fieldRow}>
            <Field
              label={t("pro_wt") || "Pro.wt"}
              value={proWtP}
              onChangeText={setProWtP}
            />
            <Field
              label={t("pch_tch") || "Pch.Tch %"}
              value={pchTch}
              onChangeText={setPchTch}
            />
          </View>
          <View style={styles.fieldRow}>
            <ReadOnlyField
              label={t("rate") || "Rate"}
              value={rateP}
              onChangeText={setRateP}
            />
            <Field
              label={t("o_c") || "O.C"}
              value={ocP}
              onChangeText={setOcP}
            />
          </View>
        </View>

        {/* Sales card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            {t("sales_value") || "Sales (S.V)"}
          </Text>

          <View style={styles.fieldRow}>
            <Field
              label={t("pro_wt") || "Pro.wt"}
              value={proWtS}
              onChangeText={setProWtS}
            />
            <Field
              label={t("wastage") || "Wst %"}
              value={wastage}
              onChangeText={setWastage}
            />
          </View>
          <View style={styles.fieldRow}>
            <ReadOnlyField
              label={t("board_rate") || "Board Rate"}
              value={boardRate}
            />
            <Field label={t("mc") || "MC"} value={mc} onChangeText={setMc} />
          </View>
        </View>

        {/* Calculate Button */}
        <TouchableOpacity
          style={[styles.calculateBtn, calculating && {opacity: 0.6}]}
          onPress={handleCalculate}
          disabled={calculating}>
          {calculating ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.calculateBtnText}>
              {t("calculate") || "Calculate"}
            </Text>
          )}
        </TouchableOpacity>

        {/* Result card - shows API response */}
        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultCardTitle}>
              {t("result") || "Result"}
            </Text>

            {result.purchase && (
              <View style={styles.resultSection}>
                <Text style={styles.resultSectionTitle}>Purchase Details</Text>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Pure Weight</Text>
                  <Text style={styles.resultValue}>
                    {result.purchase.pureWt} g
                  </Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Amount</Text>
                  <Text style={styles.resultValue}>
                    ₹ {fmt(result.purchase.amt)}
                  </Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Purchase Value</Text>
                  <Text style={[styles.resultValue, {fontWeight: "bold"}]}>
                    ₹ {fmt(result.purchase.pchValue)}
                  </Text>
                </View>
              </View>
            )}

            {result.sales && (
              <View style={styles.resultSection}>
                <Text style={styles.resultSectionTitle}>Sales Details</Text>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Effective Weight</Text>
                  <Text style={styles.resultValue}>
                    {result.sales.effectiveWt} g
                  </Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Amount</Text>
                  <Text style={styles.resultValue}>
                    ₹ {fmt(result.sales.amt)}
                  </Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Tax</Text>
                  <Text style={styles.resultValue}>
                    ₹ {fmt(result.sales.tax)}
                  </Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Sales Value</Text>
                  <Text style={[styles.resultValue, {fontWeight: "bold"}]}>
                    ₹ {fmt(result.sales.salesValue)}
                  </Text>
                </View>
              </View>
            )}

            <View
              style={[
                styles.resultRow,
                {
                  marginTop: hp(1.5),
                  paddingTop: hp(1.5),
                  borderTopWidth: 1,
                  borderTopColor: COLORS.white,
                },
              ]}>
              <Text style={[styles.resultLabel, {fontSize: wp(4)}]}>
                PR (SV - PV)
              </Text>
              <Text
                style={[
                  styles.resultValue,
                  {
                    color:
                      result.PR >= 0
                        ? COLORS.success || "#4CAF50"
                        : COLORS.danger || "#FF5252",
                    fontSize: wp(4.2),
                    fontWeight: "bold",
                  },
                ]}>
                ₹ {fmt(result.PR)}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, {fontSize: wp(3.4)}]}>
                Per Gram
              </Text>
              <Text style={[styles.resultValueSecondary, {fontSize: wp(3.8)}]}>
                ₹ {fmt(result.perGram)}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const Field = ({label, value, onChangeText}) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      keyboardType="decimal-pad"
      placeholder="0"
      placeholderTextColor={COLORS.subtext || "#B0B0B0"}
    />
  </View>
);

const ReadOnlyField = ({label, value}) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={[styles.input, styles.inputReadOnly]}>
      <Text style={styles.inputReadOnlyText}>{value}</Text>
    </View>
  </View>
);

export default RateCalculation;

const styles = StyleSheet.create({
  wrapper: {flex: 1, paddingHorizontal: wp(4)},
  title: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(4.6),
    color: COLORS.text || "#1A1A1A",
    marginTop: hp(2),
    marginBottom: hp(1.5),
    textAlign: "center",
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: hp(1),
  },
  toggleOption: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: wp(4),
  },
  radio: {
    width: wp(4),
    height: wp(4),
    borderRadius: wp(2),
    borderWidth: 1.5,
    borderColor: COLORS.subtext || "#B0B0B0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp(1.5),
  },
  radioActive: {borderColor: COLORS.accent},
  radioDot: {
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
    backgroundColor: COLORS.accent,
  },
  toggleLabel: {
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.4),
    color: COLORS.text || "#1A1A1A",
  },
  rateInfo: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3),
    color: COLORS.accent,
    textAlign: "center",
    marginBottom: hp(1.5),
    fontWeight: "600",
  },
  sectionCard: {
    backgroundColor: COLORS.card || "#FFFFFF",
    borderRadius: wp(3),
    padding: wp(4),
    marginBottom: hp(1.6),
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
  },
  sectionTitle: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.8),
    color: COLORS.accent,
    marginBottom: hp(1.2),
  },
  fieldRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: hp(1.2),
  },
  field: {width: "48%"},
  fieldLabel: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(2.8),
    color: COLORS.subtext || "#8A8A8A",
    marginBottom: hp(0.4),
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border || "#E5E5E5",
    borderRadius: wp(2),
    paddingHorizontal: wp(3),
    paddingVertical: hp(1),
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.4),
    color: COLORS.text || "#1A1A1A",
  },
  inputReadOnly: {
    backgroundColor: COLORS.subtleBg || "#F7F7F9",
    justifyContent: "center",
  },
  inputReadOnlyText: {
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.4),
    color: COLORS.subtext || "#6B6B6B",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border || "#EEEEEE",
    marginVertical: hp(1),
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.4),
    color: COLORS.text || "#1A1A1A",
  },
  totalValue: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(3.8),
    color: COLORS.text || "#1A1A1A",
  },
  resultCard: {
    backgroundColor: COLORS.accent,
    borderRadius: wp(3),
    padding: wp(4),
    marginTop: hp(0.4),
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultLabel: {
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.2),
    color: COLORS.white,
  },
  resultValue: {fontFamily: "Poppins_700Bold", fontSize: wp(4.4)},
  resultValueSecondary: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.6),
    color: COLORS.white,
  },
  calculateBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: wp(2.5),
    paddingVertical: hp(1.5),
    marginVertical: hp(1.5),
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
    elevation: 3,
  },
  calculateBtnText: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(4),
    color: COLORS.white,
  },
  resultCardTitle: {
    fontFamily: "Poppins_700Bold",
    fontSize: wp(4),
    color: COLORS.white,
    marginBottom: hp(1.5),
  },
  resultSection: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: wp(2),
    padding: wp(3),
    marginBottom: hp(1),
  },
  resultSectionTitle: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.2),
    color: COLORS.white,
    marginBottom: hp(0.8),
  },
});
