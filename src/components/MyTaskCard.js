// import React, { useEffect, useRef } from "react";
// import {
//     Animated, Image, Pressable, StyleSheet, Text, View,
// } from "react-native";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import ViewButton from "./ViewBtn";
// // Dummy avatar image
// const TaskCard = ({ item, t, navigation, openTaskModal, getStatusColor, }) => {
//     const scaleAnim = useRef(new Animated.Value(1)).current;
//     const getProgressData = (status) => {
//         switch (status?.toLowerCase()) {
//             case "open":
//                 return { progress: 0.25, color: "#3498db" }; // Blue
//             case "inprogress":
//                 return { progress: 0.6, color: "#f39c12" }; // Orange
//             case "waiting for qc":
//                 return { progress: 0.85, color: "#9b59b6" }; // Purple
//             case "rework":
//                 return { progress: 0.5, color: "#e74c3c" }; // Red
//             case "completed":
//                 return { progress: 1, color: "#2ecc71" }; // Green
//             case "overdue":
//                 return { progress: 0, color: "#D32F2F" };
//             default:
//                 return { progress: 0.1, color: COLORS.primary };
//         }
//     };

//     const progressAnim = useRef(new Animated.Value(0)).current;

//     useEffect(() => {
//         const { progress } = getProgressData(item.status);
//         Animated.timing(progressAnim, {
//             toValue: progress,
//             duration: 600,
//             useNativeDriver: false,
//         }).start();
//     }, [item.status]);
//     const handlePressIn = () => {
//         Animated.spring(scaleAnim, {
//             toValue: 0.97,
//             useNativeDriver: true,
//         }).start();
//     };

//     const handlePressOut = () => {
//         Animated.spring(scaleAnim, {
//             toValue: 1,
//             friction: 4,
//             useNativeDriver: true,
//         }).start();
//     };

//     return (
//         <Animated.View
//             style={[
//                 styles.animatedContainer,
//                 { transform: [{ scale: scaleAnim }] },
//             ]}
//         >
//             <Pressable
//                 android_ripple={{ color: "#eee" }}
//                 onPress={() => openTaskModal(item)}
//                 onPressIn={handlePressIn}
//                 onPressOut={handlePressOut}
//                 style={[
//                     styles.card,
//                     {
//                         borderColor: getStatusColor(item.status),
//                     },
//                 ]}
//             >
//                 <View style={styles.cardHeader}>
//                     <Text numberOfLines={1} style={styles.taskTitle}>
//                         {item.title || t("Untitled Task")}
//                     </Text>

//                     <View
//                         style={[
//                             styles.statusBadge,
//                             { backgroundColor: getStatusColor(item.status) },
//                         ]}
//                     >
//                         <Text style={styles.statusText}>{item.status}</Text>
//                     </View>
//                 </View>
//                 <Text numberOfLines={1} style={[{
//                     fontSize: wp(3.2),
//                     fontFamily: "Poppins_600SemiBold",
//                     color: "#1e1e1e",
//                 }]}>
//                     {item?.task_id || `T-${item?.id}`}
//                 </Text>
//                 {/* Assigned By Section */}
//                 <View style={styles.assignedRow}>
//                     <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center" }}>
//                         <Image source={{ uri: item?.assigned_by_employee_photo }} style={styles.avatar} />
//                         <View>
//                             <Text style={styles.assignedText}>
//                                 {item?.assigned_by_employee_name}{item?.assigned_by_employee_id ?
//                                     ` (${item.assigned_by_employee_id})` : ""}
//                             </Text>
//                             <Text style={{ fontSize: wp(2.9) }}>
//                                 {item?.assigned_by_employee_phone_number || t("No Phone")}
//                             </Text>
//                         </View>
//                     </View>
//                 </View>
//                 <View style={styles.progressWrapper}>
//                     <View style={styles.progressHeader}>
//                         <Text style={styles.progressLabel}>{t('progress')}</Text>
//                         <Text style={styles.progressPercent}>
//                             {Math.round(getProgressData(item.status).progress * 100)}%
//                         </Text>
//                     </View>
//                     <View style={styles.progressTrack}>
//                         <Animated.View
//                             style={[
//                                 styles.progressFill,
//                                 {
//                                     width: progressAnim.interpolate({
//                                         inputRange: [0, 1],
//                                         outputRange: ["0%", "100%"],
//                                     }),
//                                     backgroundColor: getProgressData(item.status).color,
//                                 },
//                             ]}
//                         />
//                     </View>
//                 </View>

//                 <View style={styles.dateRow}>
//                     <View style={[styles.dateBox, {
//                         borderWidth: wp(0.5),
//                         borderColor: COLORS?.primary
//                     }]}>
//                         <Text style={styles.dateLabel}>
//                             {t("assigned_date")}
//                         </Text>
//                         <Text numberOfLines={1} style={styles.dateText}>
//                             {item.assigned_date_value}
//                         </Text>
//                         <Text numberOfLines={1} style={styles.dateText}>
//                             {item?.assigned_time}
//                         </Text>
//                     </View>

//                     <View style={[styles.dateBox, {
//                         borderWidth: wp(0.5),
//                         borderColor: COLORS?.primary
//                     }]}>
//                         <Text style={styles.dateLabel}>
//                             {t("due_date")}
//                         </Text>
//                         <Text numberOfLines={1} style={styles.dateText}>
//                             {item?.due_date_value}
//                         </Text>
//                         <Text numberOfLines={1} style={[styles.dateText, {
//                             lineHeight: hp(4)

//                         }]}>
//                             {item?.due_time}
//                         </Text>
//                     </View>
//                 </View>
//                 {
//                     item?.extend_date != '' &&
//                     <View style={[styles.dateBox, {
//                         marginTop: wp(2), backgroundColor: COLORS?.primary + "12"
//                     }]}>
//                         <Text style={styles.dateLabel}>
//                             {t("extend_date")}
//                         </Text>
//                         <Text numberOfLines={1} style={[styles.dateText, {
//                         }]}>
//                             {item?.extend_date}
//                         </Text>
//                     </View>
//                 }
//                 {/* Button */}
//                 <View style={{ marginTop: hp(0.5) }}>
//                     <ViewButton
//                         status={item?.status?.toLowerCase() !== 'completed'}
//                         priority={item.priority}
//                         onPress={() => openTaskModal(item)}
//                         // onPress={() =>
//                         //     navigation?.navigate("TasKDetailById", { task: item })
//                         // }
//                         label={t("View")}
//                     />
//                 </View>
//             </Pressable>
//         </Animated.View>
//     );
// };
// export default React.memo(TaskCard);
// const styles = StyleSheet.create({
//     animatedContainer: { marginHorizontal: wp(4), marginBottom: hp(2), }, card: {
//         backgroundColor: "#fff", padding: wp(4),
//         borderRadius: wp(3),
//         borderWidth: wp(0.5), borderLeftWidth: wp(0.5), borderRightWidth: wp(0.5)
//     },
//     // 
//     progressWrapper: {
//         marginTop: hp(1.5),
//         marginBottom: hp(1.2),
//     },
//     progressHeader: {
//         flexDirection: "row",
//         justifyContent: "space-between",
//         alignItems: "center",
//         marginBottom: hp(0.6),
//     },
//     progressLabel: {
//         fontSize: wp(3.2),
//         fontFamily: "Poppins_500Medium",
//         color: "#666", textTransform: "capitalize"
//     },
//     progressPercent: {
//         fontSize: wp(3.2),
//         fontFamily: "Poppins_600SemiBold",
//         color: "#333",
//     },
//     progressTrack: {
//         height: hp(1.6),
//         width: "100%",
//         backgroundColor: "#edf0f5",
//         borderRadius: wp(3),
//         overflow: "hidden",
//     },

//     progressFill: {
//         height: "100%",
//         borderRadius: wp(3),
//     },
//     // 

//     cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", },
//     taskTitle: {
//         fontSize: wp(4.2), fontFamily: "Poppins_600SemiBold", flex: 1, color: "#1e1e1e",
//         marginRight: wp(2),
//     }, statusBadge: {
//         paddingHorizontal: wp(3), paddingVertical: hp(0.6), borderRadius: wp(5),
//         minWidth: wp(18), alignItems: "center",
//     }, statusText: {
//         color: "#fff", fontSize: wp(3), fontFamily: "Poppins_500Medium", lineHeight: wp(4.5)
//     }, assignedRow: { flexDirection: "row", alignItems: "center", marginTop: hp(1.2), },
//     avatar: {
//         width: wp(10), height: wp(10), borderRadius: wp(5),
//         marginRight: wp(2), backgroundColor: "#ccc", borderColor: COLORS?.primary, borderWidth: wp(0.3)
//     }, assignedText: { fontSize: wp(3.2), color: "#555", fontFamily: "Poppins_400Regular", textTransform: "capitalize" },
//     dateRow: {
//         flexDirection: "row", justifyContent: "space-between",
//     }, dateBox: {
//         backgroundColor: "#f8f9fb", padding: wp(3),
//         borderRadius: wp(2), flex: 1, marginRight: wp(2),
//     },
//     dateLabel: {
//         fontSize: wp(3), color: "#777", marginBottom: hp(0.5),
//         fontFamily: "Poppins_400Regular", alignSelf: "center"
//     },
//     dateText: {
//         fontSize: wp(4.5), color: "#333",
//         fontFamily: "Poppins_700Bold", alignSelf: "center", lineHeight: wp(5.8)
//     },
// });







import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Image,
    LayoutAnimation,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    UIManager,
    View,
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import ViewButton from "./ViewBtn";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TaskCard = ({ item, t, navigation, openTaskModal, getStatusColor }) => {
    const [expanded, setExpanded] = useState(false);

    const getProgressData = (status) => {
        switch (status?.toLowerCase()) {
            case "open":
                return { progress: 0.25, color: "#3498db" };
            case "inprogress":
                return { progress: 0.6, color: "#f39c12" };
            case "waiting for qc":
                return { progress: 0.85, color: "#9b59b6" };
            case "rework":
                return { progress: 0.5, color: "#e74c3c" };
            case "completed":
                return { progress: 1, color: "#2ecc71" };
            case "overdue":
                return { progress: 0, color: "#D32F2F" };
            default:
                return { progress: 0.1, color: COLORS.primary };
        }
    };

    const progressAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const { progress } = getProgressData(item.status);
        Animated.timing(progressAnim, {
            toValue: progress,
            duration: 600,
            useNativeDriver: false,
        }).start();
    }, [item.status]);

    const toggle = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpanded((p) => !p);
    };

    const statusColor = getStatusColor(item.status);
    const progressData = getProgressData(item.status);

    return (
        <View style={styles.card}>
            {/* ---------- Collapsed header (always visible) ---------- */}
            <Pressable onPress={toggle} style={styles.header}>
                <View style={{ flex: 1 }}>
                    <Text numberOfLines={expanded ? 3 : 2} style={styles.taskTitle}>
                        {item.title || t("Untitled Task")}
                    </Text>

                    <View style={styles.metaRow}>
                        <Text numberOfLines={1} style={styles.taskId}>
                            {item?.task_id || `T-${item?.id}`}
                        </Text>
                        <Ionicons name="copy-outline" size={wp(3.6)} color="#8A8A8A" />

                        <View style={[styles.statusBadge, { backgroundColor: statusColor + "22" }]}>
                            <View style={[styles.dot, { backgroundColor: statusColor }]} />
                            <Text style={[styles.statusText, { color: statusColor }]}>
                                {item.status}
                            </Text>
                        </View>
                    </View>
                </View>

                <Ionicons
                    name={expanded ? "chevron-up" : "chevron-down"}
                    size={wp(5.5)}
                    color="#333"
                    style={{ marginLeft: wp(2), marginTop: hp(0.3) }}
                />
            </Pressable>

            {/* ---------- Expanded content ---------- */}
            {expanded && (
                <View style={styles.body}>
                    <View style={styles.divider} />

                    {/* Assigned by */}
                    <Text style={styles.sectionLabel}>{t("assigned_by", { defaultValue: "Assigned by" })}</Text>
                    <View style={styles.assignedRow}>
                        {item?.assigned_by_employee_photo ? (
                            <Image source={{ uri: item.assigned_by_employee_photo }} style={styles.avatar} />
                        ) : (
                            <View style={styles.avatar} />
                        )}
                        <View style={{ flex: 1 }}>
                            <Text style={styles.assignedText}>
                                {item?.assigned_by_employee_name}
                                {item?.assigned_by_employee_id ? ` (${item.assigned_by_employee_id})` : ""}
                            </Text>
                            <Text style={styles.phoneText}>
                                {item?.assigned_by_employee_phone_number || t("No Phone")}
                            </Text>
                        </View>
                    </View>

                    {/* Progress */}
                    <View style={styles.progressWrapper}>
                        <View style={styles.progressHeader}>
                            <Text style={styles.progressLabel}>{t("progress")}</Text>
                            <Text style={styles.progressPercent}>
                                {Math.round(progressData.progress * 100)}%
                            </Text>
                        </View>
                        <View style={styles.progressTrack}>
                            <Animated.View
                                style={[
                                    styles.progressFill,
                                    {
                                        width: progressAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ["0%", "100%"],
                                        }),
                                        backgroundColor: progressData.color,
                                    },
                                ]}
                            />
                        </View>
                    </View>

                    {/* Dates */}
                    <View style={styles.dateRow}>
                        <View style={styles.dateBox}>
                            <Text style={styles.dateLabel}>{t("assigned_date")}</Text>
                            <Text numberOfLines={1} style={styles.dateText}>{item.assigned_date_value}</Text>
                            <Text numberOfLines={1} style={styles.timeText}>{item?.assigned_time}</Text>
                        </View>
                        <View style={[styles.dateBox, { marginRight: 0 }]}>
                            <Text style={styles.dateLabel}>{t("due_date")}</Text>
                            <Text numberOfLines={1} style={styles.dateText}>{item?.due_date_value}</Text>
                            <Text numberOfLines={1} style={styles.timeText}>{item?.due_time}</Text>
                        </View>
                    </View>

                    {!!item?.extend_date && (
                        <View style={[styles.dateBox, styles.extendBox]}>
                            <Text style={styles.dateLabel}>{t("extend_date")}</Text>
                            <Text numberOfLines={1} style={styles.dateText}>{item?.extend_date}</Text>
                        </View>
                    )}

                    {/* View button (same as before) */}
                    <View style={{ marginTop: hp(1.2) }}>
                        <ViewButton
                            status={item?.status?.toLowerCase() !== "completed"}
                            priority={item.priority}
                            onPress={() => openTaskModal(item)}
                            label={t("View")}
                        />
                    </View>
                </View>
            )}
        </View>
    );
};

export default React.memo(TaskCard);

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFDFB",
        marginHorizontal: wp(4),
        marginBottom: hp(1.4),
        borderRadius: wp(2.5),
        borderWidth: 1,
        borderColor: "#EFE8E2",
        paddingHorizontal: wp(3.5),
        paddingVertical: hp(1.4),
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 1,
    },
    header: { flexDirection: "row", alignItems: "flex-start" },
    taskTitle: {
        fontSize: wp(4.2),
        fontFamily: "Poppins_600SemiBold",
        color: "#1e1e1e",
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        marginTop: hp(0.6),
    },
    taskId: {
        fontSize: wp(2.9),
        fontFamily: "Poppins_400Regular",
        color: "#8A8A8A",
        marginRight: wp(1.5),
        maxWidth: wp(40),
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        marginLeft: wp(2),
        paddingHorizontal: wp(2.5),
        paddingVertical: hp(0.3),
        borderRadius: wp(5),
    },
    dot: { width: wp(1.8), height: wp(1.8), borderRadius: wp(1), marginRight: wp(1.3) },
    statusText: { fontSize: wp(2.9), fontFamily: "Poppins_600SemiBold" },

    body: { marginTop: hp(1) },
    divider: { height: 1, backgroundColor: "#EFE8E2", marginBottom: hp(1.2) },
    sectionLabel: {
        fontSize: wp(3),
        fontFamily: "Poppins_400Regular",
        color: "#777",
        marginBottom: hp(0.6),
    },
    assignedRow: { flexDirection: "row", alignItems: "center" },
    avatar: {
        width: wp(10),
        height: wp(10),
        borderRadius: wp(5),
        marginRight: wp(2.5),
        backgroundColor: "#ccc",
        borderColor: COLORS?.primary,
        borderWidth: wp(0.3),
    },
    assignedText: {
        fontSize: wp(3.3),
        color: "#333",
        fontFamily: "Poppins_500Medium",
        textTransform: "capitalize",
    },
    phoneText: { fontSize: wp(2.9), color: "#777", fontFamily: "Poppins_400Regular" },

    progressWrapper: { marginTop: hp(1.4), marginBottom: hp(1.2) },
    progressHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: hp(0.6),
    },
    progressLabel: {
        fontSize: wp(3.2),
        fontFamily: "Poppins_500Medium",
        color: "#666",
        textTransform: "capitalize",
    },
    progressPercent: { fontSize: wp(3.2), fontFamily: "Poppins_600SemiBold", color: "#333" },
    progressTrack: {
        height: hp(1.2),
        width: "100%",
        backgroundColor: "#EEE7E1",
        borderRadius: wp(3),
        overflow: "hidden",
    },
    progressFill: { height: "100%", borderRadius: wp(3) },

    dateRow: { flexDirection: "row", justifyContent: "space-between" },
    dateBox: {
        flex: 1,
        marginRight: wp(2),
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: COLORS?.primary,
        borderRadius: wp(2),
        paddingVertical: hp(1),
        paddingHorizontal: wp(2),
        alignItems: "center",
    },
    extendBox: {
        marginTop: wp(2),
        marginRight: 0,
        backgroundColor: COLORS?.primary + "12",
    },
    dateLabel: {
        fontSize: wp(3),
        color: "#777",
        marginBottom: hp(0.4),
        fontFamily: "Poppins_400Regular",
    },
    dateText: { fontSize: wp(3.8), color: "#222", fontFamily: "Poppins_700Bold" },
    timeText: { fontSize: wp(3.4), color: "#222", fontFamily: "Poppins_600SemiBold" },
});