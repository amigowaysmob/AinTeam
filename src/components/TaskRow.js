import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

const TAB_ITEMS = [
  { key: "my_task", label: "View My Tasks", route: "MyTaskListScreen" },
  {
    key: "assigned_task",
    label: "Assigned Tasks",
    route: "AssignTaskListScreen",
  },
];

// true for: true, 1, "yes", "true", "1", "y" (anything else = false)
const isYes = (v) =>
  v === true ||
  v === 1 ||
  ["yes", "true", "1", "y"].includes(String(v).trim().toLowerCase());

// checks if the API response contains a section like "assign_tasks"
const hasSection = (data, name) =>
  Array.isArray(data?.sections) &&
  data.sections.some((s) => s?.section === name);

const TaskRow = ({ homepageData }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  // ---- Permissions from admin panel (via API) ----
  const showCreate = isYes(homepageData?.allowCreateTask);
  const showMyTask = true; // always visible

  // use the flag if the backend sends one, otherwise check the assign_tasks section
  const showAssigned =
    homepageData?.allowAssignedTask !== undefined
      ? isYes(homepageData.allowAssignedTask)
      : hasSection(homepageData, "assign_tasks");

  const visibleTabs = TAB_ITEMS.filter((item) => {
    if (item.key === "my_task") return showMyTask;
    if (item.key === "assigned_task") return showAssigned;
    return true;
  });

  const singleTab = visibleTabs.length === 1;

  // ---- Animations ----
  const leftAnim = useRef(new Animated.Value(-wp(50))).current;
  const rightAnim = useRef(new Animated.Value(wp(50))).current;
  const opacityLeft = useRef(new Animated.Value(0)).current;
  const opacityRight = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      leftAnim.setValue(-wp(50));
      rightAnim.setValue(wp(50));
      opacityLeft.setValue(0);
      opacityRight.setValue(0);

      Animated.parallel([
        Animated.timing(leftAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(rightAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacityLeft, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacityRight, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }, []),
  );

  return (
    <>
      {/* Create Task button - only if admin panel allows */}
      {showCreate && (
        <Pressable
          style={styles.createWrapper}
          onPress={() =>
            navigation.navigate("CreateTask", {
              canAssign: homepageData?.canAssign,
            })
          }
        >
          <View style={styles.createBtn}>
            <Icon
              name="add-circle"
              size={wp(6)}
              color={COLORS.white}
              style={{ marginRight: wp(2) }}
            />
            <Text style={styles.createText} numberOfLines={1}>
              {t("create_new_task", { defaultValue: "Create New Task" })}
            </Text>
          </View>
        </Pressable>
      )}

      {/* My Task / Assigned Task buttons */}
      {visibleTabs.length > 0 && (
        <View
          style={[styles.container, singleTab && { justifyContent: "center" }]}
        >
          {visibleTabs.map((item) => {
            const isLeft = item.key === "my_task";
            const translateX = isLeft ? leftAnim : rightAnim;
            const opacity = isLeft ? opacityLeft : opacityRight;

            return (
              <Pressable
                key={item.key}
                style={[styles.item, singleTab && { width: wp(94) }]}
                onPress={() =>
                  navigation.navigate(item.route, { status: null })
                }
              >
                <Animated.View style={{ transform: [{ translateX }], opacity }}>
                  <View style={styles.wrapper}>
                    <View
                      style={[styles.outlineBtn, singleTab && { width: wp(94) }]}
                    >
                      <Text style={styles.outlineText} numberOfLines={1}>
                        {t(item.key, { defaultValue: item.label })}
                      </Text>
                    </View>
                  </View>
                </Animated.View>
              </Pressable>
            );
          })}
        </View>
      )}
    </>
  );
};

export default TaskRow;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: wp(94),
    alignSelf: "center",
  },
  item: {
    width: wp(46),
  },
  wrapper: {
    marginVertical: wp(1.2),
    alignItems: "center",
  },
  createWrapper: {
    alignSelf: "center",
    marginTop: hp(1),
    marginBottom: hp(0.5),
    width: wp(94),
  },
  createBtn: {
    width: wp(94),
    height: hp(6),
    borderRadius: wp(2),
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  createText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.8),
    color: COLORS.white,
  },
  outlineBtn: {
    width: wp(46),
    height: hp(5.5),
    borderRadius: wp(2),
    borderWidth: 1.2,
    borderColor: COLORS.primary,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  outlineText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.4),
    color: COLORS.primary,
  },
});