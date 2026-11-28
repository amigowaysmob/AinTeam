import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

// value if present, otherwise the fallback
const pick = (value, fallback) =>
  value !== undefined && value !== null && value !== "" ? value : fallback;

// data = { label, canCreate }
export default function CreateTaskButton({ data = {}, onPress }) {
  const { t } = useTranslation();

  // Hide only when the API explicitly says false.
  // If the API sends nothing, the button stays visible.
  if (data.canCreate === false) return null;

  return (
    <TouchableOpacity style={styles.btn} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.iconCircle}>
        <Ionicons name="add" size={wp(5.5)} color={COLORS.primary} />
      </View>
      <Text style={styles.text}>
        {pick(data.label, t("create_task", "Create Task"))}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp(3),
    height: hp(6),
    borderRadius: wp(4),
    marginHorizontal: wp(4),
    marginTop: hp(1),
    marginBottom: hp(3),
    backgroundColor: COLORS.primary,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  iconCircle: {
    width: wp(7.5),
    height: wp(7.5),
    borderRadius: wp(3.75),
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { color: COLORS.buttonText, fontSize: wp(4.6), fontWeight: "bold" },
});