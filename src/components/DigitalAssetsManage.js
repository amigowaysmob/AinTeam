import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";

const credentialsData = [
  {
    id: "1",
    label: "GitHub Repository",
    value: "github.com/company/erp",
    action: "Open",
    icon: "github",
  },
  {
    id: "2",
    label: "Server IP Address",
    value: "192.168.1.10",
    action: "Copy",
    icon: "server",
  },
  {
    id: "3",
    label: "Admin Email",
    value: "admin@abc.com",
    action: "Copy",
    icon: "mail",
  },
  {
    id: "4",
    label: "API Key",
    value: "••••••••••••••••••",
    action: "Reveal",
    icon: "key",
  },
];

const documentsData = [
  {
    id: "1",
    name: "System Architecture",
    type: "PDF",
    size: "2.4 MB",
  },
  {
    id: "2",
    name: "Project Report",
    type: "DOC",
    size: "1.8 MB",
  },
  {
    id: "3",
    name: "Database Backup",
    type: "ZIP",
    size: "14.2 MB",
  },
  {
    id: "4",
    name: "Design Files",
    type: "FIG",
    size: "8.1 MB",
  },
];

const DigiAssets = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="Digital Assets"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Vault Header */}
        <View style={styles.section}>
          <Text style={styles.subHeading}>Credentials</Text>

          {credentialsData.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.left}>
                <View style={styles.iconWrap}>
                  <Feather
                    name={item.icon}
                    size={wp(4)}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.info}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Text style={styles.value}>{item.value}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.actionBtn}>
                <Feather
                  name={
                    item.action === "Copy"
                      ? "copy"
                      : item.action === "Open"
                        ? "external-link"
                        : "eye"
                  }
                  size={15}
                  color="#fff"
                />

                <Text style={styles.actionText}>{item.action}</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Documents */}

          <Text style={[styles.subHeading, {marginTop: hp(2)}]}>
            Documents & Files
          </Text>

          <View style={styles.grid}>
            {documentsData.map((item) => (
              <View key={item.id} style={styles.docCard}>
                <View style={styles.docIconWrap}>
                  <MaterialIcons
                    name="folder"
                    size={32}
                    color={COLORS.primary}
                  />
                </View>
                <Text numberOfLines={1} style={styles.docName}>
                  {item.name}
                </Text>
                <Text style={styles.docMeta}>
                  {item.type} • {item.size}
                </Text>
                <Pressable style={styles.downloadBtn}>
                  <Ionicons name="download-outline" size={16} color="#fff" />
                  <Text style={styles.downloadText}>Download</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default DigiAssets;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },
  scrollContent: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1.5),
    paddingBottom: hp(4),
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: wp(5),
    padding: wp(4),
    marginVertical: hp(1),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {flexDirection: "row", alignItems: "center", marginBottom: hp(2)},
  headerIcon: {
    width: wp(13),
    height: wp(13),
    borderRadius: wp(6.5),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary + "15",
    marginRight: wp(3),
  },
  heading: {
    fontSize: wp(4.4),
    fontFamily: "Poppins_700Bold",
    color: "#1F2937",
  },
  headerSub: {
    marginTop: hp(0.2),
    fontSize: wp(2.8),
    fontFamily: "Poppins_400Regular",
    color: "#6B7280",
  },
  subHeading: {
    fontSize: wp(3.4),
    fontFamily: "Poppins_600SemiBold",
    color: "#111827",
    marginBottom: hp(1.2),
    marginTop: hp(0.5),
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: wp(3.5),
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.6),
    marginBottom: hp(1.2),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: wp(2),
  },
  iconWrap: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5.5),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary + "12",
    borderWidth: 1,
    borderColor: COLORS.primary + "25",
    marginRight: wp(3),
  },
  info: {flex: 1},
  label: {
    fontSize: wp(2.8),
    fontFamily: "Poppins_400Regular",
    color: "#6B7280",
  },
  value: {
    marginTop: hp(0.3),
    fontSize: wp(3),
    fontFamily: "Poppins_600SemiBold",
    color: "#1F2937",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp(3.2),
    paddingVertical: hp(0.9),
    borderRadius: wp(2),
    minWidth: wp(22),
  },

  actionText: {
    color: "#FFFFFF",
    fontSize: wp(2.4),
    fontFamily: "Poppins_500Medium",
    marginLeft: wp(1.2),
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridRow: {justifyContent: "space-between", marginBottom: hp(1.5)},
  docCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: wp(4),
    paddingVertical: hp(2),
    paddingHorizontal: wp(3),
    alignItems: "center",
    marginBottom: hp(1.5),
    shadowColor: "#000",
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  docIconWrap: {
    width: wp(15),
    height: wp(15),
    borderRadius: wp(7.5),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary + "12",
    marginBottom: hp(1),
  },
  docName: {
    fontSize: wp(3),
    fontFamily: "Poppins_600SemiBold",
    color: "#1F2937",
    textAlign: "center",
  },
  docMeta: {
    marginTop: hp(0.4),
    fontSize: wp(2.5),
    fontFamily: "Poppins_400Regular",
    color: "#6B7280",
    textAlign: "center",
  },
  downloadRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: hp(1.3),
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp(3.2),
    paddingVertical: hp(0.8),
    borderRadius: wp(2.5),
  },
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: hp(1.3),
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp(3.2),
    paddingVertical: hp(0.8),
    borderRadius: wp(2),
  },
  downloadText: {
    marginLeft: wp(1.2),
    color: "#FFFFFF",
    fontSize: wp(2.5),
    fontFamily: "Poppins_500Medium",
  },
});
