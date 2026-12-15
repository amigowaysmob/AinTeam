// import dayjs from "dayjs";
// import customParseFormat from "dayjs/plugin/customParseFormat";
// import React, { useEffect, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import {
//     Alert, Modal, Pressable, StyleSheet, Text, TextInput, View
// } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// const MONTHS = [
//     "January", "February", "March", "April", "May", "June",
//     "July", "August", "September", "October", "November", "December"
// ];
// const YEARS = Array.from({ length: 50 }, (_, i) => 2000 + i);

// const CustomDateRangePickerModal = ({
//     visible,
//     onClose,
//     onConfirm,
//     initialFrom,
//     initialTo,
//     title,
//     restrictFeatureDate
// }) => {
//     const today = dayjs();
//     dayjs.extend(customParseFormat);

//     const isDisabled = (day) => {
//         if (restrictFeatureDate && day.isAfter(today, "day")) {
//             // Disable future dates
//             return true;
//         }
//         if (fromDate && !toDate && day.isBefore(fromDate, "day")) {
//             // Disable past dates before 'fromDate' when selecting 'toDate'
//             return true;
//         }
//         return false;
//     };

//     const [fromDate, setFromDate] = useState(initialFrom ? dayjs(initialFrom) : null);
//     const [toDate, setToDate] = useState(initialTo ? dayjs(initialTo) : null);

//     const [fromText, setFromText] = useState(initialFrom ? dayjs(initialFrom).format("DD/MM/YYYY") : "");
//     const [toText, setToText] = useState(initialTo ? dayjs(initialTo).format("DD/MM/YYYY") : "");

//     const { t } = useTranslation();

//     const [currentMonth, setCurrentMonth] = useState(today.month());
//     const [currentYear, setCurrentYear] = useState(today.year());
//     const [daysInMonth, setDaysInMonth] = useState([]);

//     const yearListRef = useRef(null);

//     const goToPreviousMonth = () => {
//         const newDate = dayjs().year(currentYear).month(currentMonth).subtract(1, "month");
//         setCurrentMonth(newDate.month());
//         setCurrentYear(newDate.year());
//     };

//     const goToNextMonth = () => {
//         const newDate = dayjs().year(currentYear).month(currentMonth).add(1, "month");
//         setCurrentMonth(newDate.month());
//         setCurrentYear(newDate.year());
//     };


//     // Generate days in current month
//     useEffect(() => {
//         const firstDayOfMonth = dayjs().year(currentYear).month(currentMonth).date(1);
//         const totalDays = firstDayOfMonth.daysInMonth();
//         const startWeekDay = firstDayOfMonth.day();

//         const days = [];
//         for (let i = 0; i < startWeekDay; i++) days.push(null);
//         for (let i = 1; i <= totalDays; i++) {
//             days.push(dayjs().year(currentYear).month(currentMonth).date(i));
//         }

//         setDaysInMonth(days);
//     }, [currentMonth, currentYear, fromDate, toDate]);

//     // Scroll year list to current year
//     const scrollToYear = (year) => {
//         if (yearListRef.current) {
//             const index = YEARS.indexOf(year);
//             if (index >= 0) {
//                 yearListRef.current.scrollToIndex({ index, animated: true });
//             }
//         }
//     };

//     useEffect(() => {
//         if (visible) {
//             scrollToYear(currentYear);
//         }
//     }, [visible, currentYear]);

//     // Calendar selection
//     const selectDate = (day) => {
//         if (!fromDate || (fromDate && toDate)) {
//             setFromDate(day);
//             setFromText(day.format("DD/MM/YYYY"));
//             setToDate(null);
//             setToText("");
//             setCurrentMonth(day.month());
//             setCurrentYear(day.year());
//         } else {
//             if (day.isBefore(fromDate, "day")) return;
//             setToDate(day);
//             setToText(day.format("DD/MM/YYYY"));
//             setCurrentMonth(day.month());
//             setCurrentYear(day.year());
//         }
//     };
//     const monthListRef = useRef(null);

//     const isInRange = (day) => {
//         if (!fromDate || !toDate) return false;
//         return day.isAfter(fromDate, "day") && day.isBefore(toDate, "day");
//     };

//     // Format date input as DD/MM/YYYY
//     const formatDateInput = (text) => {
//         let digits = text.replace(/\D/g, "");
//         if (digits.length > 8) digits = digits.slice(0, 8);

//         if (digits.length >= 5) {
//             return digits.slice(0, 2) + "/" + digits.slice(2, 4) + "/" + digits.slice(4);
//         } else if (digits.length >= 3) {
//             return digits.slice(0, 2) + "/" + digits.slice(2);
//         } else {
//             return digits;
//         }
//     };
//     const handleFromChange = (text) => {
//         const formatted = formatDateInput(text);

//         // Parse date only if fully entered
//         if (formatted.length === 10) {
//             const parsed = dayjs(formatted, "DD/MM/YYYY", true);
//             if (parsed.isValid()) {
//                 // If restrictFeatureDate is true, don't allow future dates
//                 if (restrictFeatureDate && parsed.isAfter(today, "day")) {
//                     return; // Ignore the input
//                 }
//                 setFromDate(parsed.startOf("day"));
//                 setCurrentMonth(parsed.month());
//                 setCurrentYear(parsed.year());
//                 scrollToYear(parsed.year());
//             } else {
//                 return; // Ignore invalid dates
//             }
//         }

//         setFromText(formatted); // Update text only if allowed
//     };

//     const handleToChange = (text) => {
//         const formatted = formatDateInput(text);
//         if (formatted.length === 10) {
//             const parsed = dayjs(formatted, "DD/MM/YYYY", true);
//             if (parsed.isValid()) {
//                 // Block future dates
//                 if (restrictFeatureDate && parsed.isAfter(today, "day")) return;
//                 // Block dates before fromDate
//                 if (fromDate && parsed.isBefore(fromDate, "day")) return;

//                 setToDate(parsed.startOf("day"));
//                 setCurrentMonth(parsed.month());
//                 setCurrentYear(parsed.year());
//                 scrollToYear(parsed.year());
//             } else {
//                 return;
//             }
//         }

//         setToText(formatted); // Update text only if allowed
//     };

//     const confirm = () => {
//         if (!fromDate || !toDate) {
//             Alert.alert("Invalid Date", "Please select both From and To dates");
//             return;
//         }
//         onConfirm({ from: fromDate.toDate(), to: toDate.toDate() });
//         onClose();
//     };

//     const clearDates = () => {
//         setFromDate(null);
//         setToDate(null);
//         setFromText("");
//         setToText("");
//     };
//     const scrollToMonth = (month) => {
//         if (monthListRef.current) {
//             monthListRef.current.scrollToIndex({
//                 index: month,
//                 animated: true,
//             });
//         }
//     };



//     return (
//         <Modal visible={visible} transparent animationType="fade">
//             <View style={styles.overlay}>
//                 <View style={styles.modal}>
//                     <Text style={styles.title}>{title || "Select Date Range"}</Text>

//                     {/* Inputs */}

//                     <View style={styles.selectedDate}>
//                         <TextInput
//                             style={styles.dateInput}
//                             placeholder="From Date"
//                             value={fromText}
//                             onFocus={() => {
//                                 scrollToMonth(currentMonth);
//                                 scrollToYear(currentYear);
//                             }}
//                             onChangeText={handleFromChange}
//                             keyboardType="number-pad"
//                             placeholderTextColor={COLORS.primary}
//                         />
//                         <Text style={{ marginHorizontal: 5 }}>-</Text>
//                         <TextInput
//                             style={styles.dateInput}
//                             placeholder="To Date"
//                             value={toText}
//                             onChangeText={handleToChange}
//                             placeholderTextColor={COLORS.primary}
//                             keyboardType="number-pad"
//                             onFocus={() => {
//                                 scrollToMonth(currentMonth);
//                                 scrollToYear(currentYear);
//                             }}
//                         />
//                         {(fromText || toText) && (
//                             <Pressable onPress={clearDates} style={{ marginLeft: 5 }}>
//                                 <Icon name="close" size={wp(5)} color={COLORS.primary} />
//                             </Pressable>
//                         )}
//                     </View>
//                     {/* <FlatList
//                         horizontal
//                         ref={monthListRef}
//                         data={MONTHS}
//                         keyExtractor={(item) => item}
//                         showsHorizontalScrollIndicator={false}
//                         renderItem={({ item, index }) => (
//                             <Pressable
//                                 onPress={() => setCurrentMonth(index)}
//                                 style={[styles.monthItem, index === currentMonth && styles.activeMonthItem]}
//                             >
//                                 <Text style={[styles.monthText, index === currentMonth && styles.activeMonthText]}>
//                                     {item}
//                                 </Text>
//                             </Pressable>
//                         )}
//                     />
//                     <FlatList
//                         horizontal
//                         ref={yearListRef}
//                         data={YEARS}
//                         keyExtractor={(item) => item.toString()}
//                         showsHorizontalScrollIndicator={false}
//                         getItemLayout={(_, index) => ({
//                             length: wp(20),
//                             offset: hp(7) * index,
//                             index,
//                         })}
//                         onScrollToIndexFailed={(info) => {
//                             setTimeout(() => {
//                                 yearListRef.current?.scrollToIndex({ index: info.index, animated: true });
//                             }, 100);
//                         }}
//                         renderItem={({ item }) => (
//                             <Pressable
//                                 onPress={() => setCurrentYear(item)}
//                                 style={[styles.yearItem, item === currentYear && styles.activeYearItem]}
//                             >
//                                 <Text style={[styles.yearText, item === currentYear && styles.activeYearText]}>
//                                     {item}
//                                 </Text>
//                             </Pressable>
//                         )}
//                     /> */}
//                     <View style={styles.monthHeader}>
//                         <Pressable onPress={goToPreviousMonth}>
//                             <Icon name="chevron-left" size={wp(7)} color={COLORS.primary} />
//                         </Pressable>

//                         <Text style={styles.monthHeaderText}>
//                             {dayjs().month(currentMonth).format("MMMM")} {currentYear}
//                         </Text>

//                         <Pressable onPress={goToNextMonth}>
//                             <Icon name="chevron-right" size={wp(7)} color={COLORS.primary} />
//                         </Pressable>
//                     </View>


//                     {/* Calendar */}
//                     <View style={styles.grid}>
//                         {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
//                             <Text key={d} style={styles.weekDay}>{d}</Text>
//                         ))}

//                         {daysInMonth.map((day, index) => {
//                             if (!day) return <View key={`empty-${index}`} style={styles.dayItem} />;
//                             const isSelected =
//                                 (fromDate && day.isSame(fromDate, "day")) ||
//                                 (toDate && day.isSame(toDate, "day"));
//                             const isToday = day.isSame(today, "day");
//                             const inRange = isInRange(day);
//                             const disabled = isDisabled(day);  // ✅ Use the combined logic

//                             return (
//                                 <Pressable
//                                     key={day.format("YYYY-MM-DD")}
//                                     onPress={() => !disabled && selectDate(day)}
//                                     style={[
//                                         styles.dayItem,
//                                         isToday && !isSelected && styles.todayDayItem,
//                                         inRange && styles.inRangeDayItem,
//                                         isSelected && styles.activeDayItem,
//                                         disabled && { opacity: 0.3 },
//                                     ]}
//                                 >
//                                     <Text
//                                         style={[
//                                             styles.dayText,
//                                             isToday && !isSelected && styles.todayDayText,
//                                             (isSelected || inRange) && styles.activeDayText,
//                                             disabled && { color: "#999" }, // grey out disabled days
//                                         ]}
//                                     >
//                                         {day.date()}
//                                     </Text>
//                                 </Pressable>
//                             );
//                         })}
//                     </View>

//                     {/* Actions */}
//                     <View style={styles.actions}>
//                         <Pressable onPress={onClose}>
//                             <Text style={styles.cancel}>{t('cancel')}</Text>
//                         </Pressable>
//                         <Pressable
//                             onPress={confirm}
//                             disabled={!(fromDate && toDate && fromDate.isValid() && toDate.isValid())}
//                         >
//                             <Text style={[
//                                 styles.ok,
//                                 !(fromDate && toDate && fromDate.isValid() && toDate.isValid()) && { opacity: 0.5 }
//                             ]}>
//                                 {t('confirm')}
//                             </Text>
//                         </Pressable>
//                     </View>
//                 </View>
//             </View>
//         </Modal>
//     );
// };
// const styles = StyleSheet.create({
//     monthHeader: {
//         flexDirection: "row",
//         justifyContent: "space-between",
//         alignItems: "center",
//         marginVertical: hp(1),
//         paddingHorizontal: wp(4),
//     },
//     monthHeaderText: {
//         fontSize: wp(4.5),
//         fontFamily: "Poppins_600SemiBold",
//         color: COLORS.primary,
//     },
//     // 
//     overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
//     modal: { width: wp(95), backgroundColor: "#fff", borderRadius: wp(4), padding: wp(4), paddingVertical: hp(4) },
//     title: { fontSize: wp(4), fontFamily: "Poppins_600SemiBold", textAlign: "center", marginBottom: hp(1) },
//     selectedDatesContainer: { alignItems: "center", marginBottom: hp(1) },
//     selectedDate: { width: wp(85), flexDirection: "row", justifyContent: "space-between", borderWidth: wp(0.5), borderColor: COLORS.primary, paddingHorizontal: wp(2), borderRadius: wp(2), alignItems: "center" },
//     dateInput: { flex: 1, paddingHorizontal: wp(2), color: COLORS.primary, fontFamily: "Poppins_500Medium" },
//     monthItem: { marginHorizontal: wp(2), padding: wp(2), borderRadius: wp(2), marginVertical: hp(0.5) },
//     activeMonthItem: { backgroundColor: COLORS.primary },
//     monthText: { color: "#333" },
//     activeMonthText: { color: "#fff" },
//     yearItem: { marginHorizontal: wp(2), padding: wp(2), borderRadius: wp(2), marginVertical: hp(0.5) },
//     activeYearItem: { backgroundColor: COLORS.primary },
//     yearText: { color: "#333" },
//     activeYearText: { color: "#fff" },
//     grid: { flexDirection: "row", flexWrap: "wrap", marginTop: hp(1) },
//     weekDay: { width: wp(12), textAlign: "center", fontWeight: "600" },
//     dayItem: { width: wp(12), height: wp(12), justifyContent: "center", alignItems: "center", marginVertical: hp(0.5), borderRadius: wp(6) },
//     inRangeDayItem: { backgroundColor: COLORS.primary + "80" },
//     activeDayItem: { backgroundColor: COLORS.primary },
//     todayDayItem: { borderWidth: 2, borderColor: COLORS.primary },
//     todayDayText: { color: COLORS.primary, fontFamily: "Poppins_600SemiBold" },
//     dayText: { fontSize: wp(4) },
//     activeDayText: { color: "#fff", fontFamily: "Poppins_600SemiBold" },
//     actions: { flexDirection: "row", justifyContent: "space-between", marginTop: hp(2) },
//     cancel: { color: COLORS.primary, fontSize: wp(4.5) },
//     ok: { color: COLORS.primary, fontSize: wp(4.5), fontFamily: "Poppins_600SemiBold" },
// });

// export default CustomDateRangePickerModal;






import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

dayjs.extend(customParseFormat);

const WEEK_DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const WEEKEND_BLUE = "#1E9BD7";
const OTHER_MONTH_GREY = "#B8B8B8";

const CustomDateRangePickerModal = ({
    visible,
    onClose,
    onConfirm,
    initialFrom,
    initialTo,
    title,
    restrictFeatureDate,
}) => {
    const { t } = useTranslation();
    const today = dayjs().startOf("day");

    const [fromDate, setFromDate] = useState(initialFrom ? dayjs(initialFrom) : null);
    const [toDate, setToDate] = useState(initialTo ? dayjs(initialTo) : null);
    const [fromText, setFromText] = useState(initialFrom ? dayjs(initialFrom).format("DD/MM/YYYY") : "");
    const [toText, setToText] = useState(initialTo ? dayjs(initialTo).format("DD/MM/YYYY") : "");
    const [currentMonth, setCurrentMonth] = useState(
        initialFrom ? dayjs(initialFrom).month() : today.month()
    );
    const [currentYear, setCurrentYear] = useState(
        initialFrom ? dayjs(initialFrom).year() : today.year()
    );

    // ---------- same rules as before ----------
    const isDisabled = (day) => {
        if (restrictFeatureDate && day.isAfter(today, "day")) return true;
        if (fromDate && !toDate && day.isBefore(fromDate, "day")) return true;
        return false;
    };

    const isInRange = (day) => {
        if (!fromDate || !toDate) return false;
        return day.isAfter(fromDate, "day") && day.isBefore(toDate, "day");
    };

    const goToPreviousMonth = () => {
        const d = dayjs().year(currentYear).month(currentMonth).date(1).subtract(1, "month");
        setCurrentMonth(d.month());
        setCurrentYear(d.year());
    };

    const goToNextMonth = () => {
        const d = dayjs().year(currentYear).month(currentMonth).date(1).add(1, "month");
        setCurrentMonth(d.month());
        setCurrentYear(d.year());
    };

    const selectDate = (day) => {
        if (!fromDate || (fromDate && toDate)) {
            setFromDate(day);
            setFromText(day.format("DD/MM/YYYY"));
            setToDate(null);
            setToText("");
        } else {
            if (day.isBefore(fromDate, "day")) return;
            setToDate(day);
            setToText(day.format("DD/MM/YYYY"));
        }
        setCurrentMonth(day.month());
        setCurrentYear(day.year());
    };

    // ---------- typed From / To (old code kept) ----------
    const formatDateInput = (text) => {
        let digits = text.replace(/\D/g, "");
        if (digits.length > 8) digits = digits.slice(0, 8);
        if (digits.length >= 5) return digits.slice(0, 2) + "/" + digits.slice(2, 4) + "/" + digits.slice(4);
        if (digits.length >= 3) return digits.slice(0, 2) + "/" + digits.slice(2);
        return digits;
    };

    const handleFromChange = (text) => {
        const formatted = formatDateInput(text);
        if (formatted.length === 10) {
            const parsed = dayjs(formatted, "DD/MM/YYYY", true);
            if (!parsed.isValid()) return;
            if (restrictFeatureDate && parsed.isAfter(today, "day")) return;
            setFromDate(parsed.startOf("day"));
            setCurrentMonth(parsed.month());
            setCurrentYear(parsed.year());
        }
        setFromText(formatted);
    };

    const handleToChange = (text) => {
        const formatted = formatDateInput(text);
        if (formatted.length === 10) {
            const parsed = dayjs(formatted, "DD/MM/YYYY", true);
            if (!parsed.isValid()) return;
            if (restrictFeatureDate && parsed.isAfter(today, "day")) return;
            if (fromDate && parsed.isBefore(fromDate, "day")) return;
            setToDate(parsed.startOf("day"));
            setCurrentMonth(parsed.month());
            setCurrentYear(parsed.year());
        }
        setToText(formatted);
    };

    const confirm = () => {
        if (!fromDate || !toDate) {
            Alert.alert("Invalid Date", "Please select both From and To dates");
            return;
        }
        onConfirm({
            from: fromDate.format("YYYY-MM-DD"),
            to: toDate.format("YYYY-MM-DD"),
        });
        onClose();
    };

    const clearDates = () => {
        setFromDate(null);
        setToDate(null);
        setFromText("");
        setToText("");
    };

    // ---------- quick chips ----------
    const quickRanges = [
        {
            key: "yesterday",
            label: t("yesterday", { defaultValue: "Yesterday" }),
            get: () => {
                const d = today.subtract(1, "day");
                return [d, d];
            },
        },
        {
            key: "week",
            label: t("this_week", { defaultValue: "This week" }),
            get: () => {
                const start = today.subtract((today.day() + 6) % 7, "day"); // Monday
                let end = start.add(6, "day");
                if (restrictFeatureDate && end.isAfter(today, "day")) end = today;
                return [start, end];
            },
        },
        {
            key: "month",
            label: t("this_month", { defaultValue: "This Month" }),
            get: () => {
                const start = today.startOf("month");
                let end = today.endOf("month").startOf("day");
                if (restrictFeatureDate && end.isAfter(today, "day")) end = today;
                return [start, end];
            },
        },
    ];

    const applyQuick = (range) => {
        const [start, end] = range.get();
        setFromDate(start);
        setToDate(end);
        setFromText(start.format("DD/MM/YYYY"));
        setToText(end.format("DD/MM/YYYY"));
        setCurrentMonth(start.month());
        setCurrentYear(start.year());
    };

    const isChipActive = (range) => {
        if (!fromDate || !toDate) return false;
        const [start, end] = range.get();
        return fromDate.isSame(start, "day") && toDate.isSame(end, "day");
    };

    // ---------- calendar cells (Monday first, with neighbouring-month days) ----------
    const cells = useMemo(() => {
        const first = dayjs().year(currentYear).month(currentMonth).date(1).startOf("day");
        const leading = (first.day() + 6) % 7;
        const total = Math.ceil((leading + first.daysInMonth()) / 7) * 7;
        const start = first.subtract(leading, "day");
        return Array.from({ length: total }, (_, i) => start.add(i, "day"));
    }, [currentMonth, currentYear]);

    const canApply = fromDate && toDate && fromDate.isValid() && toDate.isValid();

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    {/* Quick chips */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipRow}
                    >
                        {quickRanges.map((r) => {
                            const active = isChipActive(r);
                            return (
                                <Pressable
                                    key={r.key}
                                    onPress={() => applyQuick(r)}
                                    style={[styles.chip, active && styles.chipActive]}
                                >
                                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                        {r.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    {/* From - To (clear display, still typeable) */}
                    <View style={styles.selectedDate}>
                        <TextInput
                            style={styles.dateInput}
                            placeholder="From Date"
                            value={fromText}
                            onChangeText={handleFromChange}
                            keyboardType="number-pad"
                            placeholderTextColor={COLORS.primary}
                        />
                        <Text style={styles.dash}>-</Text>
                        <TextInput
                            style={styles.dateInput}
                            placeholder="To Date"
                            value={toText}
                            onChangeText={handleToChange}
                            keyboardType="number-pad"
                            placeholderTextColor={COLORS.primary}
                        />
                    </View>

                    {/* Month header */}
                    <View style={styles.monthHeader}>
                        <Pressable onPress={goToPreviousMonth} hitSlop={10}>
                            <Icon name="chevron-left" size={wp(7)} color="#222" />
                        </Pressable>
                        <View style={styles.monthPill}>
                            <Text style={styles.monthPillText}>
                                {dayjs().month(currentMonth).format("MMMM")} {currentYear}
                            </Text>
                        </View>
                        <Pressable onPress={goToNextMonth} hitSlop={10}>
                            <Icon name="chevron-right" size={wp(7)} color="#222" />
                        </Pressable>
                    </View>

                    {/* Weekday labels */}
                    <View style={styles.weekRow}>
                        {WEEK_DAYS.map((d, i) => (
                            <Text
                                key={d}
                                style={[styles.weekDay, i >= 5 && { color: WEEKEND_BLUE }]}
                            >
                                {d}
                            </Text>
                        ))}
                    </View>

                    {/* Calendar */}
                    <View style={styles.grid}>
                        {cells.map((day, index) => {
                            const inMonth = day.month() === currentMonth;
                            const isStart = fromDate && day.isSame(fromDate, "day");
                            const isEnd = toDate && day.isSame(toDate, "day");
                            const isSelected = isStart || isEnd;
                            const inRange = isInRange(day);
                            const disabled = isDisabled(day);
                            const isWeekend = index % 7 >= 5;
                            const isToday = day.isSame(today, "day");

                            let textColor = "#333";
                            if (!inMonth) textColor = OTHER_MONTH_GREY;
                            else if (isWeekend) textColor = WEEKEND_BLUE;

                            return (
                                <Pressable
                                    key={day.format("YYYY-MM-DD")}
                                    onPress={() => !disabled && selectDate(day)}
                                    style={styles.cellWrap}
                                >
                                    <View
                                        style={[
                                            styles.cell,
                                            isToday && !isSelected && !inRange && styles.todayCell,
                                            inRange && styles.inRangeCell,
                                            isSelected && styles.selectedCell,
                                            disabled && { opacity: 0.3 },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.dayText,
                                                { color: textColor },
                                                (isSelected || inRange) && styles.activeDayText,
                                            ]}
                                        >
                                            {day.date()}
                                        </Text>
                                    </View>
                                </Pressable>
                            );
                        })}
                    </View>

                    <View style={styles.divider} />

                    {/* Actions */}
                    <View style={styles.actions}>
                        <Pressable onPress={clearDates} hitSlop={8}>
                            <Text style={styles.clearText}>{t("clear", { defaultValue: "Clear" })}</Text>
                        </Pressable>

                        <View style={{ flexDirection: "row" }}>
                            <Pressable onPress={onClose} style={styles.cancelBtn}>
                                <Text style={styles.cancelText}>{t("cancel")}</Text>
                            </Pressable>
                            <Pressable
                                onPress={confirm}
                                disabled={!canApply}
                                style={[styles.applyBtn, !canApply && { opacity: 0.5 }]}
                            >
                                <Text style={styles.applyText}>
                                    {t("apply", { defaultValue: "Apply" })}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modal: {
        width: wp(95),
        backgroundColor: "#fff",
        borderRadius: wp(4),
        paddingHorizontal: wp(4),
        paddingVertical: hp(2.5),
    },

    chipRow: { paddingBottom: hp(1.2) },
    chip: {
        paddingHorizontal: wp(4),
        paddingVertical: hp(0.9),
        borderRadius: wp(2),
        borderWidth: 1,
        borderColor: "#CFCFCF",
        backgroundColor: "#fff",
        marginRight: wp(2.5),
    },
    chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    chipText: { fontFamily: "Poppins_500Medium", fontSize: wp(3.3), color: "#333" },
    chipTextActive: { color: "#fff" },

    selectedDate: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: wp(0.4),
        borderColor: COLORS.primary,
        borderRadius: wp(2),
        paddingHorizontal: wp(2),
        marginBottom: hp(1),
    },
    dateInput: {
        flex: 1,
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.8),
        color: COLORS.primary,
        fontFamily: "Poppins_500Medium",
        textAlign: "center",
    },
    dash: { marginHorizontal: wp(1), color: "#555" },

    monthHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginVertical: hp(1),
        paddingHorizontal: wp(6),
    },
    monthPill: {
        backgroundColor: "#111",
        borderRadius: wp(2),
        paddingHorizontal: wp(5),
        paddingVertical: hp(0.7),
    },
    monthPillText: { color: "#fff", fontFamily: "Poppins_500Medium", fontSize: wp(3.8) },

    weekRow: { flexDirection: "row", marginTop: hp(0.5) },
    weekDay: {
        width: wp(12.1),
        textAlign: "center",
        fontFamily: "Poppins_400Regular",
        fontSize: wp(3.4),
        color: "#AAA",
    },

    grid: { flexDirection: "row", flexWrap: "wrap", marginTop: hp(0.5) },
    cellWrap: {
        width: wp(12.1),
        height: wp(12),
        justifyContent: "center",
        alignItems: "center",
    },
    cell: {
        width: wp(10),
        height: wp(10),
        borderRadius: wp(2),
        justifyContent: "center",
        alignItems: "center",
    },
    todayCell: { borderWidth: 1.5, borderColor: COLORS.primary },
    inRangeCell: { backgroundColor: COLORS.primary + "CC" },
    selectedCell: { backgroundColor: COLORS.primary },
    dayText: { fontFamily: "Poppins_500Medium", fontSize: wp(3.8) },
    activeDayText: { color: "#fff", fontFamily: "Poppins_600SemiBold" },

    divider: { height: 1, backgroundColor: "#DDD", marginTop: hp(1.2) },

    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: hp(1.6),
    },
    clearText: { color: "#E02424", fontFamily: "Poppins_500Medium", fontSize: wp(3.8) },
    cancelBtn: {
        paddingHorizontal: wp(4),
        paddingVertical: hp(0.9),
        borderRadius: wp(2),
        borderWidth: 1,
        borderColor: "#BDBDBD",
        backgroundColor: "#F3F3F3",
        marginRight: wp(2.5),
    },
    cancelText: { color: "#222", fontFamily: "Poppins_500Medium", fontSize: wp(3.6) },
    applyBtn: {
        paddingHorizontal: wp(5),
        paddingVertical: hp(0.9),
        borderRadius: wp(2),
        backgroundColor: COLORS.primary,
    },
    applyText: { color: "#fff", fontFamily: "Poppins_600SemiBold", fontSize: wp(3.6) },
});

export default CustomDateRangePickerModal;