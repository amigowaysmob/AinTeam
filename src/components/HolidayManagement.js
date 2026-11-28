import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";
import LeaveDatePicker from "./LeaveDatePicker";

const HolidayManagement = () => {
  const navigation = useNavigation();

  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [holidayModal, setHolidayModal] = useState(false);
  const [holidayName, setHolidayName] = useState("");

  const [holidays, setHolidays] = useState([
    {
      id: "1",
      date: "15/08/2026",
      name: "Independence Day",
    },
    {
      id: "2",
      date: "25/12/2026",
      name: "Christmas Day",
    },
  ]);

  const handleDateSelect = ({from}) => {
    const date =
      `${String(from.getDate()).padStart(2, "0")}/` +
      `${String(from.getMonth() + 1).padStart(2, "0")}/` +
      `${from.getFullYear()}`;

    setSelectedDate(date);

    const exists = holidays.find((item) => item.date === date);

    if (exists) {
      Alert.alert("Holiday Already Added", exists.name);
    } else {
      setHolidayModal(true);
    }

    setShowPicker(false);
  };

  const addHoliday = () => {
    if (!holidayName.trim()) {
      Alert.alert("Required", "Please enter holiday name");

      return;
    }

    setHolidays((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        date: selectedDate,
        name: holidayName.trim(),
      },
    ]);

    setHolidayName("");
    setHolidayModal(false);
  };

  const deleteHoliday = (id) => {
    Alert.alert(
      "Delete Holiday",
      "Are you sure you want to remove this holiday?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setHolidays((prev) => prev.filter((item) => item.id !== id));
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="Holiday Management"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        <View style={styles.headerCard}>
          <Text style={styles.heading}>Manage Holidays</Text>

          <Text style={styles.description}>
            Select dates and maintain company holiday calendar
          </Text>

          <Pressable
            style={styles.selectButton}
            onPress={() => setShowPicker(true)}>
            <Text style={styles.calendarIcon}>📅</Text>

            <Text style={styles.selectText}>Select Holiday Date</Text>
          </Pressable>
        </View>

        <View style={styles.listContainer}>
          <View style={styles.listHeader}>
            <Text style={styles.title}>Holiday List</Text>

            <View style={styles.count}>
              <Text style={styles.countText}>{holidays.length}</Text>
            </View>
          </View>

          {holidays.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📭</Text>

              <Text style={styles.emptyText}>No holidays added</Text>
            </View>
          ) : (
            holidays.map((item) => (
              <View key={item.id} style={styles.holidayCard}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateText}>{item.date.split("/")[0]}</Text>

                  <Text style={styles.monthText}>
                    {item.date.split("/")[1]}
                  </Text>
                </View>

                <View style={styles.details}>
                  <Text style={styles.name}>{item.name}</Text>

                  <Text style={styles.fullDate}>{item.date}</Text>
                </View>

                <Pressable
                  onPress={() => deleteHoliday(item.id)}
                  style={styles.delete}>
                  <Text>🗑️</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <LeaveDatePicker
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onConfirm={handleDateSelect}
        maxDateSelect={1}
        title="Select Holiday Date"
      />

      <Modal visible={holidayModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}>
          <View style={styles.modal}>
            <View style={styles.handle} />

            <Text style={styles.modalTitle}>Add Holiday</Text>

            <View style={styles.selectedBox}>
              <Text style={styles.selectedLabel}>Selected Date</Text>

              <Text style={styles.selectedDate}>{selectedDate}</Text>
            </View>

            <TextInput
              value={holidayName}
              onChangeText={setHolidayName}
              placeholder="Holiday name"
              placeholderTextColor="#999"
              style={styles.input}
            />

            <View style={styles.actions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => {
                  setHolidayModal(false);
                  setHolidayName("");
                }}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable style={styles.saveBtn} onPress={addHoliday}>
                <Text style={styles.saveText}>Save Holiday</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default HolidayManagement;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
  },

  scroll: {
    padding: wp(4),
    paddingBottom: hp(4),
  },

  headerCard: {
    backgroundColor: "#fff",
    borderRadius: wp(5),
    padding: wp(5),
    elevation: 4,
  },

  heading: {
    fontSize: wp(5),
    fontFamily: "Poppins_700Bold",
    color: "#111",
  },

  description: {
    marginTop: hp(0.7),
    color: "#777",
    fontFamily: "Poppins_400Regular",
    fontSize: wp(3.3),
  },

  selectButton: {
    marginTop: hp(2.5),
    backgroundColor: COLORS.primary,
    height: hp(6),
    borderRadius: wp(3),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  calendarIcon: {
    marginRight: wp(2),
    fontSize: wp(4),
  },

  selectText: {
    color: "#fff",
    fontSize: wp(3.8),
    fontFamily: "Poppins_600SemiBold",
  },

  listContainer: {
    marginTop: hp(2),
    backgroundColor: "#fff",
    borderRadius: wp(5),
    padding: wp(4),
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp(2),
  },

  title: {
    fontSize: wp(4.5),
    fontFamily: "Poppins_700Bold",
  },

  count: {
    backgroundColor: "#EEF3FF",
    width: wp(9),
    height: wp(9),
    borderRadius: wp(5),
    justifyContent: "center",
    alignItems: "center",
  },

  countText: {
    color: COLORS.primary,
    fontFamily: "Poppins_700Bold",
  },

  holidayCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFBFF",
    borderRadius: wp(3),
    padding: wp(3),
    marginBottom: hp(1.3),
  },

  dateBox: {
    backgroundColor: COLORS.primary,
    width: wp(14),
    height: wp(14),
    borderRadius: wp(3),
    justifyContent: "center",
    alignItems: "center",
  },

  dateText: {
    color: "#fff",
    fontSize: wp(5),
    fontFamily: "Poppins_700Bold",
  },

  monthText: {
    color: "#fff",
    fontSize: wp(3),
  },

  details: {
    flex: 1,
    marginLeft: wp(3),
  },

  name: {
    fontSize: wp(3.8),
    fontFamily: "Poppins_600SemiBold",
    color: "#111",
  },

  fullDate: {
    color: "#777",
    fontSize: wp(3),
    marginTop: hp(0.3),
  },

  delete: {
    padding: wp(2),
  },

  empty: {
    alignItems: "center",
    paddingVertical: hp(4),
  },

  emptyIcon: {
    fontSize: wp(10),
  },

  emptyText: {
    color: "#888",
    marginTop: hp(1),
  },

  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,.45)",
  },

  modal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: wp(7),
    borderTopRightRadius: wp(7),
    padding: wp(6),
  },

  handle: {
    width: wp(15),
    height: hp(0.5),
    backgroundColor: "#ddd",
    alignSelf: "center",
    borderRadius: 10,
    marginBottom: hp(2),
  },

  modalTitle: {
    fontSize: wp(5),
    textAlign: "center",
    fontFamily: "Poppins_700Bold",
  },

  selectedBox: {
    backgroundColor: "#F1F5FF",
    padding: wp(3),
    borderRadius: wp(3),
    marginTop: hp(2),
  },

  selectedLabel: {
    color: "#777",
  },

  selectedDate: {
    color: COLORS.primary,
    fontFamily: "Poppins_700Bold",
    marginTop: 3,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: wp(3),
    height: hp(6),
    paddingHorizontal: wp(3),
    marginTop: hp(2),
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: hp(3),
  },

  cancelBtn: {
    padding: wp(3),
  },

  cancelText: {
    color: "#777",
    fontSize: wp(4),
  },

  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp(6),
    paddingVertical: hp(1.5),
    borderRadius: wp(3),
  },

  saveText: {
    color: "#fff",
    fontFamily: "Poppins_700Bold",
  },
});
