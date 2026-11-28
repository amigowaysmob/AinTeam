import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

// const TAB_ITEMS = [
//   {
//     key: "my_task",
//     icon: require("../../assets/myTaskFill.png"),
//     route: "MyTaskListScreen",
//     isMaterialIcon: false,
//   },
//   {
//     key: "assigned_task",
//     icon: require("../../assets/assignTaskFill.png"),
//     route: "AssignTaskListScreen",
//     isMaterialIcon: false,
//   },
// ];
const TAB_ITEMS = [
  { key: "my_task", label: "View My Tasks", route: "MyTaskListScreen" },
  { key: "assigned_task", label: "Assigned Tasks", route: "AssignTaskListScreen" },
];
const TaskRow = ({ homepageData }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();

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
      {/* <Text>{JSON.stringify(homepageData, null, 2)}</Text> */}
    {homepageData?.allowCreateTask && (
  <Pressable
    style={{
      alignSelf: "center",
      marginTop: hp(1),
      width: wp(84),
    }}
    onPress={() => {
      navigation.navigate("CreateTaskScreen"); // use your real route name
    }}
  
        >
          {/* <Animated.View>
            <ImageBackground
              resizeMode="cover"
              source={require("../../assets/cardBg.png")}
              style={[
                styles.card,
                {
                  width: wp(92),
                  alignItems: "center",
                  justifyContent: "center",
                  height: hp(7),
                },
              ]}
              imageStyle={[
                styles.cardImage,
                {
                  borderRadius: wp(2),
                },
              ]}
            >
              <Icon
                name="add-circle"
                size={wp(8)}
                color="#fff"
                style={{ marginRight: hp(2) }}
              />

              <Text
                style={[
                  styles.greeting,
                  {
                    maxWidth: wp(70),
                    fontSize: wp(4.3),
                    lineHeight: wp(6),
                  },
                ]}
                numberOfLines={2}
              >
                {t("create_new_task")}
              </Text>
            </ImageBackground>
          </Animated.View> */}
        </Pressable>
      )}

      <View style={styles.container}>
       {TAB_ITEMS.map((item, index) => {
  const isLeft = index === 0;
  const translateX = isLeft ? leftAnim : rightAnim;
  const opacity = isLeft ? opacityLeft : opacityRight;

  return (
    <Pressable
      key={item.key}
      style={styles.item}
      // onPress={() => navigation.navigate(item.route, { status: null })}
      // onPress={() => navigation.navigate(item.route, { status: null })}
      onPress={() => {
  navigation.navigate("AssignTaskListScreen", {
    status: null,
  });
}}
    >
      <Animated.View style={{ transform: [{ translateX }], opacity }}>
        <View style={styles.wrapper}>
          <View style={styles.outlineBtn}>
            <Text style={styles.outlineText} numberOfLines={1}>
              {t(item.key, { defaultValue: item.label })}
            </Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
})}
        {/* <Pressable
          style={{
            alignSelf: "center",
            marginTop: hp(0),
            width: wp(94),
          }}
          onPress={() => navigation.navigate("AllEmployeeList")} // Change to your route
        >
          <Animated.View>
            <ImageBackground
              resizeMode="cover"
              source={require("../../assets/cardBg.png")}
              style={[
                styles.card,
                {
                  width: wp(94),
                  alignItems: "center",
                  justifyContent: "center",
                  height: hp(7),
                },
              ]}
              imageStyle={[
                styles.cardImage,
                {
                  borderRadius: wp(2),
                },
              ]}
            >
              <Icon
                name="groups"
                size={wp(8)}
                color="#fff"
                style={{ marginRight: hp(2) }}
              />

              <Text
                style={[
                  styles.greeting,
                  {
                    maxWidth: wp(70),
                    fontSize: wp(4.3),
                    lineHeight: wp(6),
                  },
                ]}
                numberOfLines={1}
              >
                {t("view_all_employee")}
              </Text>
            </ImageBackground>
          </Animated.View>
        </Pressable> */}
      </View>
    </>
  );
};
export default TaskRow;
// const styles = StyleSheet.create({
//   container: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     width: wp(94),
//     alignSelf: "center",
//   },
//   item: {
//     width: wp(46),
//   },
//   wrapper: {
//     marginVertical: wp(2),
//     alignItems: "center",
//   },
//   card: {
//     width: wp(46),
//     height: hp(8),
//     paddingHorizontal: hp(2),
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   cardImage: {
//     borderRadius: wp(2),
//   },
//   icon: {
//     width: wp(7),
//     height: wp(7),
//     marginRight: hp(1),
//   },
//   materialIcon: {
//     marginRight: hp(1),
//   },
//   greeting: {
//     fontFamily: "Poppins_600SemiBold",
//     color: COLORS.white,
//     fontSize: wp(3.3),
//     lineHeight: hp(2.6),
//     flexShrink: 1,
//     maxWidth: wp(30),
//   },
// });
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

  card: {
    width: wp(46),
    height: hp(6.5),
    paddingHorizontal: wp(3),
    flexDirection: "row",
    alignItems: "center",
  },

  cardImage: {
    borderRadius: wp(2),
  },

  icon: {
    width: wp(5.5),
    height: wp(5.5),
    marginRight: wp(2),
  },

  materialIcon: {
    marginRight: wp(2),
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
  greeting: {
    fontFamily: "Poppins_600SemiBold",
    color: COLORS.white,
    fontSize: wp(2.9),
    lineHeight: hp(2.1),
    flexShrink: 1,
    maxWidth: wp(30),
  },
});