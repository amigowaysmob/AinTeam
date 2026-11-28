import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
  Keyboard,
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
import Icon from "react-native-vector-icons/MaterialIcons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CustomDropdownData from "./CustomDropDownwihtUI";
import LeaveDatePicker from "./LeaveDatePicker";

const ApplyLeaveModal = ({
  visible,
  onClose,
  onSubmit,
  leaveType,
  setLeaveType,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  permissionDate,
  setPermissionDate,
  fromTime,
  setFromTime,
  toTime,
  setToTime,
  // --- Slot Leave fields ---
  customShiftSlots = [],
  halfDaySplit = null,
  slotStart,
  setSlotStart,
  slotEnd,
  setSlotEnd,
  slotDate,
  setSlotDate,
  // --- Half Day fields (non-customshift employees) ---
  halfDayDate,
  setHalfDayDate,
  halfDayPart,
  setHalfDayPart,
  // --- Emergency proof (state lives in the parent) ---
  proofFiles = [],
  onAddProof,
  onRemoveProof,
  leaveTypeArr,
  reason,
  setReason,
  t,
  formatDate,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [leaveTypeVisible, setLeaveTypeVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [allowedLeave, setallowedLeave] = useState(1);

  const [showDatePickerNative, setShowDatePickerNative] = useState(false);
  const [showFromTimePicker, setShowFromTimePicker] = useState(false);
  const [showToTimePicker, setShowToTimePicker] = useState(false);
  const [showSlotDatePicker, setShowSlotDatePicker] = useState(false);
  const [showHalfDayDatePicker, setShowHalfDayDatePicker] = useState(false);

  // matches "Permission", "permission", "permmision" (typo from API), etc.
  const isPermission = (leaveType?.label || "")
    .trim()
    .toLowerCase()
    .startsWith("perm");

  const isSlot = !!leaveType?.isSlot;

  const isHalfDay = !!leaveType?.isHalfDay;
  const halfDayOptions = halfDaySplit
    ? [halfDaySplit.firstHalf, halfDaySplit.secondHalf].filter(Boolean)
    : [];

  // Emergency leave shows the proof attachment section
  const isEmergency =
    (leaveType?.label || "").trim().toLowerCase() === "emergency";

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleDateSelect = (range) => {
    const start = range?.fromDate || range?.from || range?.startDate || "";
    const end = range?.toDate || range?.to || range?.endDate || "";
    setFromDate(start ? String(start) : "");
    setToDate(end ? String(end) : "");
    setShowPicker(false);
    setErrors((prev) => ({...prev, dateRange: ""}));
  };

  const formatRange = () => {
    if (!fromDate) {
      return t?.("select_date_range") || "Select Date Range";
    }
    const safeFrom = String(fromDate || "");
    const safeTo = String(toDate || "");
    if (!toDate) {
      return `From: ${formatDate?.(safeFrom) || safeFrom} - ?`;
    }
    return `${formatDate?.(safeFrom) || safeFrom} - ${
      formatDate?.(safeTo) || safeTo
    }`;
  };

  const clearRange = () => {
    setFromDate("");
    setToDate("");
    setErrors((prev) => ({...prev, dateRange: ""}));
  };

  const clearPermissionDate = () => {
    setPermissionDate("");
    setErrors((prev) => ({...prev, permissionDate: ""}));
  };

  const clearSlotDate = () => {
    setSlotDate("");
    setErrors((prev) => ({...prev, slotDate: ""}));
  };

  const clearHalfDayDate = () => {
    setHalfDayDate("");
    setErrors((prev) => ({...prev, halfDayDate: ""}));
  };

  const formatTime = (time) => {
    if (!time) return "";
    const d = time instanceof Date ? time : new Date(time);
    if (isNaN(d.getTime())) return "";
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  // Generic date -> "YYYY-MM-DD" formatter
  const formatISODate = (date) => {
    if (!date) return "";
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return "";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const formatPermissionDateISO = (date) => formatISODate(date);

  const formatPermissionDateDisplay = (date) => {
    const iso = formatPermissionDateISO(date);
    if (!iso) return "";
    return formatDate?.(iso) || iso;
  };

  const validateForm = () => {
    const newErrors = {};

    if (!leaveType?.value) {
      newErrors.leaveType = "Leave type is required";
    }

    if (isPermission) {
      if (!permissionDate) {
        newErrors.permissionDate = "Please select a date";
      }
      if (!fromTime) {
        newErrors.fromTime = "From time is required";
      }
      if (!toTime) {
        newErrors.toTime = "To time is required";
      }
      if (fromTime && toTime && formatTime(toTime) <= formatTime(fromTime)) {
        newErrors.toTime = "To time must be after from time";
      }
    } else if (isSlot) {
      if (!slotDate) {
        newErrors.slotDate = "Please select a date";
      }
      if (!slotStart || !slotEnd) {
        newErrors.slotStart = "Please select a slot";
      }
    } else if (isHalfDay) {
      if (!halfDayDate) {
        newErrors.halfDayDate = "Please select a date";
      }
      if (!halfDayPart) {
        newErrors.halfDayPart = "Please select a part";
      }
    } else {
      if (!fromDate || !toDate) {
        newErrors.dateRange = "Please select a date range";
      }
    }

    if (!reason?.trim()) {
      newErrors.reason = "Reason is required";
    }

    // To make proof mandatory for Emergency leave, uncomment:
    // if (isEmergency && proofFiles.length === 0) {
    //   newErrors.proof = "Please attach proof for emergency leave";
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toISODateString = (value) => {
    if (!value) return "";
    const d = value instanceof Date ? value : new Date(value);
    if (isNaN(d.getTime())) return String(value);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    if (isPermission) {
      onSubmit?.({
        mode: "permission",
        leaveType: leaveType.value,
        date: formatPermissionDateISO(permissionDate),
        fromTime: formatTime(fromTime),
        toTime: formatTime(toTime),
        reason,
      });
    } else if (isSlot) {
      onSubmit?.({
        mode: "slot",
        leaveType: leaveType.value,
        startDate: formatPermissionDateISO(slotDate),
        endDate: formatPermissionDateISO(slotDate),
        slotStart,
        slotEnd,
        reason,
      });
    } else if (isHalfDay) {
      onSubmit?.({
        mode: "halfday",
        leaveType: leaveType.value,
        startDate: formatPermissionDateISO(halfDayDate),
        endDate: formatPermissionDateISO(halfDayDate),
        halfDayLabel: halfDayPart?.label,
        halfDayStart: halfDayPart?.start,
        halfDayEnd: halfDayPart?.end,
        reason,
      });
    } else {
      onSubmit?.({
        mode: "leave",
        leaveType: leaveType.value,
        startDate: toISODateString(fromDate),
        endDate: toISODateString(toDate),
        reason,
      });
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <SafeAreaView style={{flex: 1}}>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View
            style={[
              styles.overlay,
              {paddingBottom: hp(keyboardVisible ? 20 : 0)},
            ]}>
            <View
              style={[
                styles.container,
                isPermission && styles.containerPermission,
                isSlot && styles.containerSlot,
                isHalfDay && styles.containerSlot,
                isEmergency && styles.containerEmergency,
              ]}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>Apply Leave</Text>

                <Pressable
                  style={styles.input}
                  onPress={() => setLeaveTypeVisible(true)}>
                  <Text style={{color: leaveType?.label ? "#000" : "#555"}}>
                    {leaveType?.label || "Select Leave Type"}
                  </Text>
                </Pressable>
                {errors.leaveType && (
                  <Text style={styles.errorText}>{errors.leaveType}</Text>
                )}

                {/* --- Permission-only fields --- */}
                {isPermission && (
                  <>
                    <Pressable
                      style={styles.dateButton}
                      onPress={() => {
                        if (leaveType?.value) {
                          setShowDatePickerNative(true);
                        } else {
                          setErrors((prev) => ({
                            ...prev,
                            leaveType: "Leave type is required",
                          }));
                        }
                      }}>
                      <Icon name="calendar-today" size={wp(4)} color="#555" />
                      <Text numberOfLines={1} style={styles.buttonText}>
                        {permissionDate
                          ? formatPermissionDateDisplay(permissionDate)
                          : t?.("select_date") || "Select Date"}
                      </Text>
                      {permissionDate && (
                        <Pressable
                          onPress={clearPermissionDate}
                          style={styles.clearIcon}>
                          <Icon name="close" size={wp(5)} color="#555" />
                        </Pressable>
                      )}
                    </Pressable>
                    {errors.permissionDate && (
                      <Text style={styles.errorText}>
                        {errors.permissionDate}
                      </Text>
                    )}

                    <View style={styles.timeRow}>
                      <Pressable
                        style={[styles.dateButton, styles.timeButton]}
                        onPress={() => setShowFromTimePicker(true)}>
                        <Icon name="access-time" size={wp(4)} color="#555" />
                        <Text numberOfLines={1} style={styles.buttonText}>
                          {fromTime ? formatTime(fromTime) : "From Time"}
                        </Text>
                      </Pressable>

                      <Pressable
                        style={[styles.dateButton, styles.timeButton]}
                        onPress={() => setShowToTimePicker(true)}>
                        <Icon name="access-time" size={wp(4)} color="#555" />
                        <Text numberOfLines={1} style={styles.buttonText}>
                          {toTime ? formatTime(toTime) : "To Time"}
                        </Text>
                      </Pressable>
                    </View>
                    {(errors.fromTime || errors.toTime) && (
                      <Text style={styles.errorText}>
                        {errors.fromTime || errors.toTime}
                      </Text>
                    )}
                  </>
                )}

                {/* --- Slot Leave-only fields --- */}
                {isSlot && (
                  <>
                    <Pressable
                      style={styles.dateButton}
                      onPress={() => {
                        if (leaveType?.value) {
                          setShowSlotDatePicker(true);
                        } else {
                          setErrors((prev) => ({
                            ...prev,
                            leaveType: "Leave type is required",
                          }));
                        }
                      }}>
                      <Icon name="calendar-today" size={wp(4)} color="#555" />
                      <Text numberOfLines={1} style={styles.buttonText}>
                        {slotDate
                          ? formatPermissionDateDisplay(slotDate)
                          : t?.("select_date") || "Select Date"}
                      </Text>
                      {slotDate && (
                        <Pressable onPress={clearSlotDate} style={styles.clearIcon}>
                          <Icon name="close" size={wp(5)} color="#555" />
                        </Pressable>
                      )}
                    </Pressable>
                    {errors.slotDate && (
                      <Text style={styles.errorText}>{errors.slotDate}</Text>
                    )}

                    <Text style={styles.slotSectionLabel}>Available Slots</Text>
                    <View style={styles.slotChipsWrap}>
                      {customShiftSlots.map((slot, idx) => {
                        const selected =
                          slotStart === slot.start && slotEnd === slot.end;
                        return (
                          <Pressable
                            key={`${slot.start}-${slot.end}-${idx}`}
                            style={[
                              styles.slotChip,
                              selected && styles.slotChipSelected,
                            ]}
                            onPress={() => {
                              setSlotStart(slot.start);
                              setSlotEnd(slot.end);
                              setErrors((prev) => ({...prev, slotStart: ""}));
                            }}>
                            <Text
                              style={[
                                styles.slotChipText,
                                selected && styles.slotChipTextSelected,
                              ]}>
                              {slot.start} - {slot.end}
                            </Text>
                          </Pressable>
                        );
                      })}
                      {customShiftSlots.length === 0 && (
                        <Text style={styles.slotEmptyText}>
                          No slots available
                        </Text>
                      )}
                    </View>
                    {errors.slotStart && (
                      <Text style={styles.errorText}>{errors.slotStart}</Text>
                    )}
                  </>
                )}

                {/* --- Half Day-only fields --- */}
                {isHalfDay && (
                  <>
                    <Pressable
                      style={styles.dateButton}
                      onPress={() => {
                        if (leaveType?.value) {
                          setShowHalfDayDatePicker(true);
                        } else {
                          setErrors((prev) => ({
                            ...prev,
                            leaveType: "Leave type is required",
                          }));
                        }
                      }}>
                      <Icon name="calendar-today" size={wp(4)} color="#555" />
                      <Text numberOfLines={1} style={styles.buttonText}>
                        {halfDayDate
                          ? formatPermissionDateDisplay(halfDayDate)
                          : t?.("select_date") || "Select Date"}
                      </Text>
                      {halfDayDate && (
                        <Pressable onPress={clearHalfDayDate} style={styles.clearIcon}>
                          <Icon name="close" size={wp(5)} color="#555" />
                        </Pressable>
                      )}
                    </Pressable>
                    {errors.halfDayDate && (
                      <Text style={styles.errorText}>{errors.halfDayDate}</Text>
                    )}

                    <Text style={styles.slotSectionLabel}>Select Half</Text>
                    <View style={styles.slotChipsWrap}>
                      {halfDayOptions.map((part, idx) => {
                        const selected =
                          halfDayPart?.label === part.label &&
                          halfDayPart?.start === part.start &&
                          halfDayPart?.end === part.end;
                        return (
                          <Pressable
                            key={`${part.label}-${part.start}-${idx}`}
                            style={[
                              styles.slotChip,
                              selected && styles.slotChipSelected,
                            ]}
                            onPress={() => {
                              setHalfDayPart(part);
                              setErrors((prev) => ({...prev, halfDayPart: ""}));
                            }}>
                            <Text
                              style={[
                                styles.slotChipText,
                                selected && styles.slotChipTextSelected,
                              ]}>
                              {part.label} ({part.start} - {part.end})
                            </Text>
                          </Pressable>
                        );
                      })}
                      {halfDayOptions.length === 0 && (
                        <Text style={styles.slotEmptyText}>
                          No half-day options available
                        </Text>
                      )}
                    </View>
                    {errors.halfDayPart && (
                      <Text style={styles.errorText}>{errors.halfDayPart}</Text>
                    )}
                  </>
                )}

                {/* --- Date-range fields --- */}
                {!isPermission && !isSlot && !isHalfDay && (
                  <>
                    <Pressable
                      style={styles.dateButton}
                      onPress={() => {
                        if (leaveType?.value) {
                          setShowPicker(true);
                        } else {
                          setErrors((prev) => ({
                            ...prev,
                            leaveType: "Leave type is required",
                          }));
                        }
                      }}>
                      <Icon name="calendar-today" size={wp(4)} color="#555" />
                      <Text numberOfLines={1} style={styles.buttonText}>
                        {formatRange()}
                      </Text>
                      {(fromDate || toDate) && (
                        <Pressable onPress={clearRange} style={styles.clearIcon}>
                          <Icon name="close" size={wp(5)} color="#555" />
                        </Pressable>
                      )}
                    </Pressable>
                    {errors.dateRange && (
                      <Text style={styles.errorText}>{errors.dateRange}</Text>
                    )}
                  </>
                )}

                {/* Reason (always shown) */}
                <TextInput
                  placeholder="Reason"
                  value={reason}
                  onChangeText={(text) => {
                    setReason(text);
                    setErrors((prev) => ({...prev, reason: ""}));
                  }}
                  style={[styles.input, styles.textArea]}
                  placeholderTextColor="#555"
                  multiline
                />
                {errors.reason && (
                  <Text style={styles.errorText}>{errors.reason}</Text>
                )}

                {/* --- Emergency leave: proof (image / PDF / Word) --- */}
                {isEmergency && (
                  <View style={styles.proofSection}>
                    <Text style={styles.slotSectionLabel}>
                      Proof (image / PDF / Word)
                    </Text>

                    {proofFiles.map((f, i) => (
                      <View key={`${f.uri}-${i}`} style={styles.proofItem}>
                        <Text numberOfLines={1} style={styles.proofItemName}>
                          📎 {f.name}
                        </Text>
                        <Pressable onPress={() => onRemoveProof?.(i)}>
                          <Icon name="close" size={wp(5)} color="#DC2626" />
                        </Pressable>
                      </View>
                    ))}

                    <Pressable style={styles.attachBtn} onPress={onAddProof}>
                      <Icon name="attach-file" size={wp(4.5)} color={COLORS.primary} />
                      <Text style={styles.attachBtnText}>Attach proof</Text>
                    </Pressable>
                    {errors.proof && (
                      <Text style={styles.errorText}>{errors.proof}</Text>
                    )}
                  </View>
                )}

                <View style={styles.buttons}>
                  <Pressable style={styles.cancel} onPress={onClose}>
                    <Text style={styles.btnText}>Cancel</Text>
                  </Pressable>
                  <Pressable style={styles.submit} onPress={handleSubmit}>
                    <Text style={styles.btnText}>Apply</Text>
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </View>

          <CustomDropdownData
            title="Choose Leave Type"
            isVisible={leaveTypeVisible}
            data={leaveTypeArr}
            selectedItem={leaveType}
            onClose={() => setLeaveTypeVisible(false)}
            onSelect={(item) => {
              setLeaveType(item);
              setallowedLeave(item?.allowed);
              setErrors({});
              // reset every mode's fields when leave type changes
              setFromDate("");
              setToDate("");
              setPermissionDate("");
              setFromTime("");
              setToTime("");
              setSlotStart("");
              setSlotEnd("");
              setSlotDate("");
              setHalfDayDate("");
              setHalfDayPart(null);
              setLeaveTypeVisible(false);
            }}
          />

          {!isPermission && !isSlot && !isHalfDay && (
            <LeaveDatePicker
              visible={showPicker}
              onClose={() => setShowPicker(false)}
              onConfirm={handleDateSelect}
              initialFrom={fromDate}
              initialTo={toDate}
              restrictFeatureDate={false}
              disablePastDates={true}
              maxDateSelect={allowedLeave}
            />
          )}

          {showDatePickerNative && (
            <DateTimePicker
              value={permissionDate ? new Date(permissionDate) : new Date()}
              mode="date"
              minimumDate={new Date()}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) => {
                setShowDatePickerNative(Platform.OS === "ios");
                if (event.type !== "dismissed" && selectedDate) {
                  setPermissionDate(selectedDate);
                  setErrors((prev) => ({...prev, permissionDate: ""}));
                }
                if (Platform.OS !== "ios") setShowDatePickerNative(false);
              }}
            />
          )}

          {showSlotDatePicker && (
            <DateTimePicker
              value={slotDate ? new Date(slotDate) : new Date()}
              mode="date"
              minimumDate={new Date()}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) => {
                setShowSlotDatePicker(Platform.OS === "ios");
                if (event.type !== "dismissed" && selectedDate) {
                  setSlotDate(selectedDate);
                  setErrors((prev) => ({...prev, slotDate: ""}));
                }
                if (Platform.OS !== "ios") setShowSlotDatePicker(false);
              }}
            />
          )}

          {showHalfDayDatePicker && (
            <DateTimePicker
              value={halfDayDate ? new Date(halfDayDate) : new Date()}
              mode="date"
              minimumDate={new Date()}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) => {
                setShowHalfDayDatePicker(Platform.OS === "ios");
                if (event.type !== "dismissed" && selectedDate) {
                  setHalfDayDate(selectedDate);
                  setErrors((prev) => ({...prev, halfDayDate: ""}));
                }
                if (Platform.OS !== "ios") setShowHalfDayDatePicker(false);
              }}
            />
          )}

          {showFromTimePicker && (
            <DateTimePicker
              value={fromTime ? new Date(fromTime) : new Date()}
              mode="time"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedTime) => {
                setShowFromTimePicker(Platform.OS === "ios");
                if (event.type !== "dismissed" && selectedTime) {
                  setFromTime(selectedTime);
                  setErrors((prev) => ({...prev, fromTime: ""}));
                }
                if (Platform.OS !== "ios") setShowFromTimePicker(false);
              }}
            />
          )}

          {showToTimePicker && (
            <DateTimePicker
              value={toTime ? new Date(toTime) : new Date()}
              mode="time"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedTime) => {
                setShowToTimePicker(Platform.OS === "ios");
                if (event.type !== "dismissed" && selectedTime) {
                  setToTime(selectedTime);
                  setErrors((prev) => ({...prev, toTime: ""}));
                }
                if (Platform.OS !== "ios") setShowToTimePicker(false);
              }}
            />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

export default ApplyLeaveModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: wp(5),
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: wp(4),
    padding: wp(4),
    width: wp(95),
    alignSelf: "center",
    height: hp(46),
  },
  containerPermission: {
    height: hp(56),
  },
  containerSlot: {
    height: hp(60),
  },
  // Emergency: grows with the attached files, scrolls if it gets too tall
  containerEmergency: {
    height: undefined,
    maxHeight: hp(80),
  },
  title: {
    fontSize: wp(5),
    fontWeight: "700",
    marginBottom: hp(2),
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: wp(2),
    padding: wp(3),
    marginBottom: hp(1),
    justifyContent: "center",
  },
  textArea: {
    height: hp(10),
    textAlignVertical: "top",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS?.white,
    padding: wp(3),
    borderRadius: wp(2),
    marginVertical: hp(1),
    paddingVertical: hp(2),
    borderWidth: wp(0.3),
    borderColor: "#CCC",
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeButton: {
    flex: 1,
    marginHorizontal: wp(1),
  },
  buttonText: {
    flex: 1,
    color: "#555",
    marginLeft: wp(2),
    fontSize: wp(3.5),
    fontWeight: "600",
  },
  clearIcon: {
    marginLeft: wp(2),
  },
  buttons: {
    flexDirection: "row",
    marginTop: hp(1),
  },
  cancel: {
    flex: 1,
    backgroundColor: "#9CA3AF",
    padding: wp(3),
    borderRadius: wp(2),
    marginRight: wp(2),
    alignItems: "center",
  },
  submit: {
    flex: 1,
    backgroundColor: COLORS?.primary,
    padding: wp(3),
    borderRadius: wp(2),
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
  },
  errorText: {
    color: "#DC2626",
    fontSize: wp(3),
    marginBottom: hp(1),
    marginTop: -hp(0.5),
  },

  slotSectionLabel: {
    fontSize: wp(3.3),
    fontWeight: "600",
    color: "#374151",
    marginTop: hp(1),
    marginBottom: hp(0.8),
  },
  slotChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  slotChip: {
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: wp(2),
    paddingHorizontal: wp(3),
    paddingVertical: hp(1),
    marginRight: wp(2),
    marginBottom: wp(2),
  },
  slotChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  slotChipText: {
    fontSize: wp(3.3),
    color: "#374151",
    fontWeight: "600",
  },
  slotChipTextSelected: {
    color: "#FFF",
  },
  slotEmptyText: {
    color: "#9CA3AF",
    fontSize: wp(3.2),
    fontStyle: "italic",
  },

  // Emergency proof
  proofSection: {
    marginBottom: hp(1),
  },
  proofItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: wp(2),
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.8),
    marginBottom: hp(0.6),
  },
  proofItemName: {
    flex: 1,
    fontSize: wp(3.2),
    color: "#111827",
    marginRight: wp(2),
  },
  attachBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: wp(2),
    paddingVertical: hp(1),
  },
  attachBtnText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: wp(3.4),
    marginLeft: wp(1.5),
  },
});