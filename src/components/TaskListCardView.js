import { memo } from "react";
import {
    Image,
    LayoutAnimation,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { COLORS } from "../../app/resources/colors";
import { wp } from "../../app/resources/dimensions";

const DetailRow = memo(({icon, title, value, color = "#1976D2", image}) => (
  <View
    style={[
      styles.detailRow,
      {
        backgroundColor: `${color}15`,
      },
    ]}>
    {image ? (
      <Image source={{uri: image}} style={styles.employeeImage} />
    ) : (
      <View style={styles.detailIcon}>
        <Icon name={icon} size={wp(4)} color={color} />
      </View>
    )}
    <View style={styles.detailContent}>
      <Text style={styles.detailTitle}>{title}</Text>
      <Text style={styles.detailValue} numberOfLines={3}>
        {value || "-"}
      </Text>
    </View>
  </View>
));

const TaskViewCard = ({item, expanded, toggleCard}) => {
  const isExpanded = expanded === item?._id;

  const assignedEmployee = item?.assigned_to;

  return (
    <Pressable
      onPress={() => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        toggleCard(item?._id);
      }}
      style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.iconBox}>
          <Icon name="assignment" size={wp(7)} color="#1976D2" />
        </View>

        <View style={styles.taskInfo}>
          <Text
            style={styles.taskTitle}
            numberOfLines={isExpanded ? undefined : 2}>
            {item?.title || "-"}
          </Text>

          <Text style={styles.taskNumber}>{item?.no || "-"}</Text>
        </View>

        <View style={styles.statusBox}>
          <Text style={styles.statusText}>{item?.status || "-"}</Text>
        </View>
      </View>

      {/* Always Visible Assigned To */}
      <View style={styles.assignedSection}>
        <DetailRow
          icon="person"
          title="Assigned To"
          value={assignedEmployee?.employeeName || "-"}
          image={assignedEmployee?.employeeImage}
          color="#009688"
        />
      </View>

      {/* Expandable Details */}
      {isExpanded && (
        <View style={styles.expandBox}>
          <DetailRow
            icon="priority-high"
            title="Priority"
            value={item?.priority?.name}
            color="#FF9800"
          />

          <DetailRow
            icon="timer"
            title="Time Spent"
            value={`${item?.time_spent_seconds || 0} sec`}
            color="#3F51B5"
          />

          <DetailRow
            icon="source"
            title="Source"
            value={item?.source}
            color="#E91E63"
          />
          {item?.detail && (
            <DetailRow
              icon="description"
              title="Details"
              value={item?.detail || "No details"}
              color="#673AB7"
            />
          )}
        </View>
      )}
    </Pressable>
  );
};

export default memo(TaskViewCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS?.primary + "10",
    borderRadius: wp(2),
    padding: wp(2),
    marginBottom: wp(1.2),
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  taskInfo: {
    flex: 1,
  },

  taskTitle: {
    fontSize: wp(3.2),
    fontWeight: "700",
    color: "#1F2937",
  },

  taskNumber: {
    marginTop: 5,
    fontSize: 13,
    color: "#6B7280",
  },

  statusBox: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  statusText: {
    color: "#2E7D32",
    fontSize: 12,
    fontWeight: "700",
  },

  assignedSection: {
    marginTop: 12,
  },

  expandBox: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
    paddingTop: 10,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: wp(1),
    padding: wp(2),
    marginBottom: 8,
  },

  detailIcon: {
    width: wp(10),
    height: wp(10),
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp(2),
  },

  employeeImage: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    marginRight: wp(2),
    backgroundColor: "#DDD",
  },

  detailContent: {
    flex: 1,
  },
  detailTitle: {
    fontSize: wp(2.8),
    color: "#6B7280",
  },
  detailValue: {
    fontSize: wp(3.8),
    color: "#111827",
    fontWeight: "600",
    marginTop: 2,
  },
});
