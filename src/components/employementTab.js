import React from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { wp } from "../../app/resources/dimensions";

const EmploymentTab = () => {
  const { t } = useTranslation();

  const employee = {
    employeeId: "EMP001",
    designation: "Senior React Native Developer",
    department: "Engineering",
    manager: "John Smith",
    location: "Chennai",
    employmentType: "Full Time",
    joiningDate: "12 Jan 2023",
    status: "Active",
  };

  const timeline = [
    {
      title: "Offer Accepted",
      subtitle: "Employment offer confirmed",
      date: "02 Jan 2023",
      icon: "document-text-outline",
      completed: true,
    },
    {
      title: "Joined Company",
      subtitle: "Onboarded to the organization",
      date: "12 Jan 2023",
      icon: "briefcase-outline",
      completed: true,
    },
    {
      title: "Probation Started",
      subtitle: "3-month probation period",
      date: "12 Jan 2023",
      icon: "hourglass-outline",
      completed: true,
    },
    {
      title: "Probation Completed",
      subtitle: "Successfully completed probation",
      date: "12 Apr 2023",
      icon: "checkmark-circle-outline",
      completed: true,
    },
    {
      title: "Assigned to Project",
      subtitle: "HR Management System",
      date: "18 Apr 2023",
      icon: "layers-outline",
      completed: true,
    },
    {
      title: "Performance Review",
      subtitle: "Rated: Exceeds Expectations",
      date: "05 Jan 2024",
      icon: "star-outline",
      completed: true,
    },
    {
      title: "Promotion",
      subtitle: "Promoted to Senior React Native Developer",
      date: "15 Jan 2024",
      icon: "trending-up-outline",
      completed: true,
    },
    {
      title: "Current Position",
      subtitle: "Engineering Department",
      date: "Present",
      icon: "person-circle-outline",
      completed: true,
    },
  ];

  return (
    <View style={styles.container}>
      {/* <View style={styles.headerContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.designation}>{employee.designation}</Text>
          <Text style={styles.department}>{employee.department}</Text>
        </View>
        <Text style={styles.heading}>Employment Journey</Text>
      </View> */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {timeline.map((item, index) => (
          <View key={index} style={styles.timelineRow}>
            <View style={styles.timelineLeft}>
              <View
                style={[
                  styles.iconCircle,
                  item.completed && styles.completedCircle,
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={item.completed ? "#FFF" : COLORS.primary}
                />
              </View>

              {index !== timeline.length - 1 && <View style={styles.line} />}
            </View>

            <View style={styles.timelineContent}>
              <View style={styles.timelineHeader}>
                <Text style={styles.timelineTitle}>{item.title}</Text>

                <Text style={styles.timelineDate}>{item.date}</Text>
              </View>

              <Text style={styles.timelineSubtitle}>{item.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default React.memo(EmploymentTab);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
    padding: wp(2),
  },

  headerContainer: {
    paddingBottom: wp(2),
  },

  summaryCard: {
    backgroundColor: COLORS.primary + "10",
    borderRadius: wp(2),
    padding: wp(3),
    borderWidth: 1,
    borderColor: "#ECECEC",
    marginBottom: wp(4),
  },

  designation: {
    fontSize: wp(4),
    color: "#222",
    fontFamily: "Poppins_700Bold",
  },

  department: {
    marginTop: 5,
    color: "#666",
    fontSize: wp(3.2),
    fontFamily: "Poppins_500Medium",
  },

  heading: {
    fontSize: wp(3.5),
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
    marginBottom: wp(2),
  },

  scrollArea: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: wp(8),
  },

  timelineRow: {
    flexDirection: "row",
    marginBottom: wp(2),
  },

  timelineLeft: {
    width: wp(10),
    alignItems: "center",
  },

  iconCircle: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary + "15",
  },

  completedCircle: {
    backgroundColor: COLORS.primary,
  },

  line: {
    flex: 1,
    width: 2,
    backgroundColor: "#DDD",
    marginTop: wp(2),
    marginBottom: -wp(2),
  },

  timelineContent: {
    flex: 1,
    paddingLeft: wp(4),
    paddingBottom: wp(5),
  },

  timelineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  timelineTitle: {
    flex: 1,
    fontSize: wp(3.5),
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
    marginRight: wp(2),
  },

  timelineDate: {
    color: "#777",
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
  },

  timelineSubtitle: {
    marginTop: 4,
    color: "#777",
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
  },
});
