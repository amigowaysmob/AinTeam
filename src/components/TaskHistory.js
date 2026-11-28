import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { memo, useCallback, useMemo } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";

const ATTACHMENTS = [
  {
    id: "1",
    name: "Requirement.pdf",
    type: "PDF",
    size: "2.4 MB",
  },
  {
    id: "2",
    name: "Design.png",
    type: "Image",
    size: "1.1 MB",
  },
  {
    id: "3",
    name: "Flowchart.pdf",
    type: "PDF",
    size: "3.6 MB",
  },
];

const TimelineItem = memo(({item, isLast}) => (
  <View style={styles.timelineRow}>
    <View style={styles.left}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: `${item.color}20`,
          },
        ]}>
        <Ionicons name={item.icon} size={20} color={item.color} />
      </View>
      {!isLast && (
        <View
          style={[
            styles.line,
            {
              backgroundColor: item.color,
            },
          ]}
        />
      )}
    </View>
    <View
      style={[
        styles.timelineCard,
        {
          borderLeftColor: item.color,
        },
      ]}>
      <View style={styles.timelineHeader}>
        <Text style={styles.timelineTitle}>{item.title}</Text>

        <Text style={styles.timelineTime}>{item.time}</Text>
      </View>

      <Text style={styles.timelineDesc}>{item.description}</Text>
    </View>
  </View>
));
const AttachmentItem = memo(({item}) => (
     
  <TouchableOpacity activeOpacity={0.8} style={styles.fileCard}>
    <View style={styles.fileIcon}>
      <MaterialIcons
        name="insert-drive-file"
        size={wp(5)}
        color={COLORS.primary}
      />
    </View>
    <Text numberOfLines={1} style={styles.fileName}>
      {item.name}
    </Text>
    <Text style={styles.fileMeta}>
      {item.type} • {item.size}
    </Text>
    <View style={styles.downloadBtn}>
      <Ionicons name="download-outline" size={16} color="#fff" />
      <Text style={styles.downloadText}>Download</Text>
    </View>
  </TouchableOpacity>
));
const TaskHistory = ({route}) => {
  const task = route?.params?.task;
  const historyData = useMemo(
    () => [
      {
        id: "1",
        icon: "add-circle",
        color: "#2563EB",
        title: "Task Created",
        description: `${
          task?.assigned_by_employee_name || "Admin"
        } created this task.`,
        time: `${task?.assigned_date || ""} • ${task?.assigned_time || ""}`,
      },
      {
        id: "2",
        icon: "person-circle",
        color: "#10B981",
        title: "Assigned",
        description: `Assigned to ${
          task?.assigned_to_employee_name || "Employee"
        }.`,
        time: `${task?.assigned_date || ""}`,
      },
      {
        id: "3",
        icon: "checkmark-circle",
        color: "#F59E0B",
        title: "Status Updated",
        description: `Current Status : ${task?.status || "Pending"}.`,
        time: `${task?.updated_date || ""}`,
      },
    ],
    [task],
  );
  const renderHistory = useCallback(
    ({item, index}) => (
      <TimelineItem item={item} isLast={index === historyData.length - 1} />
    ),
    [historyData.length],
  );
  const renderAttachment = useCallback(
    ({item}) => <AttachmentItem item={item} />,
    [],
  );
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <CommonHeader
        title="Task History"
        showBackButton
        onBackPress={() => navigation?.goBack()}
      />
      <View style={styles.summaryCard}>
        <Text style={styles.taskTitle}>{task?.title}</Text>
        <View style={styles.idBadge}>
          <Text style={styles.ticket}>{task?.ticket_no}</Text>
        </View>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: hp(3)}}>
        <Text style={styles.sectionTitle}>Activity Timeline</Text>

        <FlatList
          data={historyData}
          renderItem={renderHistory}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.timelineContainer}
        />

        {/* <Text style={styles.sectionTitle}>Attachments</Text>

        <FlatList
          horizontal
          data={ATTACHMENTS}
          renderItem={renderAttachment}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.attachmentContainer}
        /> */}
      </ScrollView>
    </View>
  );
};
export default memo(TaskHistory);
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  summaryCard: {
    margin: wp(4),
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: wp(3),
    elevation: 4,
  },
  taskTitle: {
    fontSize: wp(3.2),
    color: "#111827",
    fontFamily: "Poppins_500Medium",
  },
  idBadge: {
    alignSelf: "flex-start",
    marginTop: hp(1),
    backgroundColor: "#EEF4FF",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  ticket: {
    color: COLORS.primary,
    fontFamily: "Poppins_500Medium",
    fontSize: wp(3.2),
  },

  sectionTitle: {
    fontSize: wp(3.5),
    marginHorizontal: wp(4),
    marginBottom: hp(1.5),
    color: "#111827",
    fontFamily: "Poppins_600SemiBold",
  },

  timelineContainer: {
    paddingHorizontal: wp(4),
  },

  timelineRow: {
    flexDirection: "row",
    marginBottom: hp(2),
  },

  left: {
    width: 40,
    alignItems: "center",
  },

  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  line: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },

  timelineCard: {
    flex: 1,
    backgroundColor: "#fff",
    marginLeft: 14,
    borderRadius: 8,
    padding: wp(3),
    borderLeftWidth: 4,
    elevation: 3,
  },

  timelineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  timelineTitle: {
    fontSize: wp(3.3),
    color: "#111827",
    fontFamily: "Poppins_500Medium",
  },

  timelineTime: {
    fontSize: wp(2.6),
    color: "#64748B",
    fontFamily: "Poppins_400Regular",
  },
  timelineDesc: {
    marginTop: 6,
    color: "#475569",
    fontSize: wp(2.8),
    fontFamily: "Poppins_400Regular",
  },
  attachmentContainer: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(3),
  },

  fileCard: {
    width: wp(40),
    backgroundColor: "#fff",
    borderRadius: 10,
    marginRight: wp(3),
    padding: wp(2),
    alignItems: "center",
    elevation: 3,
  },
  fileIcon: {
    width: wp(10),
    height: wp(10),
    borderRadius: 25,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
  },

  fileName: {
    marginTop: 10,
    color: "#111827",
    fontSize: wp(2.2),
    fontFamily: "Poppins_500Medium",
  },

  fileMeta: {
    marginTop: 4,
    color: "#64748B",
    fontSize: wp(2.2),
    fontFamily: "Poppins_400Regular",
  },
  downloadBtn: {
    marginTop: hp(1.5),
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 6,
  },
  downloadText: {
    color: "#fff",
    marginLeft: 5,
    fontSize: wp(2.5),
    fontFamily: "Poppins_500Medium",
  },
});
