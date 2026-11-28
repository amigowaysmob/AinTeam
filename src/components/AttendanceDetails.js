import { useNavigation } from "@react-navigation/native";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Icon } from "react-native-elements";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

/**
 * homepageData.sections includes an entry shaped like:
 * {
 *   "section": "attendance",
 *   "attendance": {
 *     "month": 7,
 *     "year": 2026,
 *     "totalPresent": 18,
 *     "totalAbsent": 2,
 *     "totalHalfDay": 0
 *   }
 * }
 * This component reads ONLY that shape — no separate "data" prop,
 * no "cards" array, since the API doesn't provide either.
 */
const AttendanceDetails = ({ homepageData }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const attendance = useMemo(() => {
    const section = homepageData?.sections?.find(
      (item) => item.section === "attendance",
    );
    return section?.attendance ?? null;
  }, [homepageData]);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [homepageData, fadeAnim]);

  const formattedDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // Nothing to show yet (homepageData still loading, or section missing)
  if (!attendance) {
    return null;
  }

  const { month, year, totalPresent, totalAbsent, totalHalfDay } = attendance;

  // Not returned by the API directly — derived from what we have.
  const totalWorkingDays = (totalPresent ?? 0) + (totalAbsent ?? 0) + (totalHalfDay ?? 0);

  const monthName = new Date(year, month - 1).toLocaleDateString("en-GB", {
    month: "long",
  });

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() =>
          navigation.navigate("AttendanceLog", { hData: attendance })
        }
      >
        <View style={styles.headerRow}>
          <Text numberOfLines={1} style={styles.title}>
            {`${monthName} ${year}`}
          </Text>

          <Pressable
            onPress={() =>
              navigation.navigate("AttendanceLog", { hData: attendance })
            }
            style={styles.viewButton}
          >
            <Icon
              name="arrow-right"
              type="feather"
              color={COLORS.primary}
              size={wp(5)}
            />
          </Pressable>
        </View>

        <View style={[styles.headerRow, { marginVertical: wp(1) }]}>
          <Text style={[styles.title, { fontSize: wp(3.5) }]}>
            {`Total Working Days - ${totalWorkingDays}`}
          </Text>

          <Pressable
            onPress={() => navigation.navigate("Employeepayrollscreen")}
            style={[styles.viewSButton, { backgroundColor: COLORS.primary }]}
          >
            <Text style={[styles.viewButtonText, { color: "#fff" }]}>
              Payroll
            </Text>
          </Pressable>
        </View>

        <Animated.View style={{ opacity: fadeAnim }}>
          <ImageBackground
            style={[
              styles.summaryCard,
              {
                backgroundColor: COLORS.primary,
                borderRadius: wp(2),
              },
            ]}
          >
            <View style={styles.summaryHalf}>
              <Text style={styles.summaryText}>
                {`${t("Present Days")}: ${totalPresent}`}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryHalf}>
              <Text style={styles.summaryText}>
                {`${t("Absent Days")}: ${totalAbsent}`}
              </Text>
            </View>
          </ImageBackground>
        </Animated.View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginTop: hp(1),
            paddingHorizontal: wp(2),
          }}
        >
          <Text style={styles.taskLabel}>Half Days: {totalHalfDay}</Text>
        </View>

  

        <View style={{ marginTop: hp(2) }}>
          <Pressable
            onPress={() => navigation.navigate("LeaveManagement")}
            style={{
              width: wp(80),
              height: hp(5),
              alignSelf: "center",
              backgroundColor: COLORS.primary,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: wp(5),
            }}
          >
            <Text
              style={{
                fontFamily: "Poppins_500SemiBold",
                fontSize: wp(4),
                color: COLORS.white,
                lineHeight: hp(5),
              }}
            >
              Apply Leave
            </Text>
          </Pressable>
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1),
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(4.2),
    color: "#111",
  },
  viewButton: {
    padding: wp(1),
  },
  viewSButton: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(4),
  },
  viewButtonText: {
    fontFamily: "Poppins_500SemiBold",
    fontSize: wp(3.2),
  },
  summaryCard: {
    flexDirection: "row",
    marginTop: hp(1.2),
    paddingVertical: hp(1.6),
    overflow: "hidden",
  },
  summaryHalf: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  summaryText: {
    color: "#fff",
    fontFamily: "Poppins_500SemiBold",
    fontSize: wp(3.4),
  },
  taskLabel: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3.3),
    color: "#444",
  },
  dateText: {
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3),
    color: "#888",
    textAlign: "right",
    marginTop: hp(0.5),
  },
});

export default AttendanceDetails;