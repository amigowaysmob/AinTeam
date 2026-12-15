import { createStackNavigator } from "@react-navigation/stack";
import AdminAttendanceDetails from "../AdminAttendanceDetails";
import AdminEmployeeAttendanceDetail from "../AdminEmployeeAttendanceDetail";
import AllEmployeeList from "../AllEmpList";
import ApproveLeaveManagement from "../ApproveLeaveManagement";
import AssignTaskListScreen from "../AssignTaskListScreen";
import Attendance from "../Attendance";
import AttendanceLog from "../AttendanceLog";
import AttendanceMarkScreen from "../AttendanceScreen";
import ChangeMpin from "../ChangeMpin";
import ChatConvoScreen from "../ChatConvoScreen";
import ChatProfileScreen from "../ChatUserProfileScreen";
import CollectionAreas from "../CollectionAreas";
import CreateMpin from "../CreateMpin";
import CreateTask from "../CreateTask";
import DigiAssets from "../DigitalAssetsManage";
import Employeepayrollscreen from "../Employeepayrollscreen";
import EmployeeProfile from "../EmployeeProfile";
import TaskAnalytics from "../EmployeeTaskAnaliytics";
import ExternalChat from "../ExternalChat";
import forgetotpVerfication from "../forgetotpVerfication";
import ForwardScreen from "../ForwardScreen";
import GroupChatScreen from "../GroupChatScreen";
import HolidayManagement from "../HolidayManagement";
import LeaveManagement from "../LeaveManagement";
import Login from "../Login";
import MaintainancePage from "../MaintainancePage";
import MobileLogin from "../MobileLogin";
import MpinLoginScreen from "../MpinLoginScreen";
import MyEarnings from "../MyEarnings";
import MyTaskListScreen from "../MyTaskListScreen";
import Notification from "../Notification";
import OtpVerfication from "../otpVerfication";
import OurStoreScreen from "../Ourstore";
import PayrollEmpList from "../PayrollEmpList";
import PayrollLogScreen from "../PayrollLogScreen";
import PayrollMonthLog from "../PayrollMonthLog";
import PayRollScreen from "../PayRollScreen";
import PolicyDetails from "../PolicyDetails";
import PolicyManagementScreen from "../PolicyManagementScreen";
import PrivacyPolicyScreen from "../PrivacyPolicy";
import ProjectDetailsScreen from "../ProjectDetailsScreen";
import ProjectListScreen from "../ProjectListScreen";
import RateCalculationScreen from "../RateCalculationScreen";
import Remainder from "../Remainder";
import ResetMpin from "../ResetMpin";
import SettingsScreen from "../Settings";
import SplashScreen from "../SplashScreen";
import { default as TasKDetailById, default as TaskMessages } from "../TasKDetailById";
import TaskDetails from "../TaskDetails";
import TaskHistory from "../TaskHistory";
import TaskManagementAdmin from "../TaskMnageAdmin";
import TermsScreen from "../Terms";
import TrainingMaterial from "../TrainingMaterial";
import UpdateTask from "../UpdateTask";
import WakeUpScreen from "../WakeUpScreen";
import BottomTab from "./BottomTab";

export default function StackNavi() {
  const Stack = createStackNavigator();
  return (
    <Stack.Navigator
      initialRouteName="splash"
      screenOptions={{headerShown: false}}>
      <Stack.Screen name="splash" component={SplashScreen} />
      <Stack.Screen name="login" component={Login} />
      <Stack.Screen name="home" component={BottomTab} />
       <Stack.Screen
    name="ExternalChat"
    component={ExternalChat}
  />
      <Stack.Screen name="MobileLogin" component={MobileLogin} />
      <Stack.Screen name="OtpVerfication" component={OtpVerfication} />
      <Stack.Screen name="CreateMpin" component={CreateMpin} />
      <Stack.Screen name="MpinLoginScreen" component={MpinLoginScreen} />
      <Stack.Screen name="MaintainancePage" component={MaintainancePage} />
      <Stack.Screen name="ChangeMpin" component={ChangeMpin} />
      <Stack.Screen
        name="forgetotpVerfication"
        component={forgetotpVerfication}
      />
      <Stack.Screen name="ResetMpin" component={ResetMpin} />
      <Stack.Screen name="MyTaskListScreen" component={MyTaskListScreen} />
      <Stack.Screen
        name="AssignTaskListScreen"
        component={AssignTaskListScreen}
      />
      <Stack.Screen name="CreateTask" component={CreateTask} />
      <Stack.Screen name="Notification" component={Notification} />
      <Stack.Screen name="TasKDetailById" component={TasKDetailById} />
      <Stack.Screen name="OurStoreScreen" component={OurStoreScreen} />
      <Stack.Screen name="TermsScreen" component={TermsScreen} />
      <Stack.Screen
        name="PrivacyPolicyScreen"
        component={PrivacyPolicyScreen}
      />
      <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
      <Stack.Screen name="UpdateTask" component={UpdateTask} />
      <Stack.Screen name="Attendance" component={Attendance} />
      <Stack.Screen name="PayRollScreen" component={PayRollScreen} />
      <Stack.Screen name="AttendanceLog" component={AttendanceLog} />
      <Stack.Screen name="PayrollLogScreen" component={PayrollLogScreen} />
      <Stack.Screen name="Remainder" component={Remainder} />
      <Stack.Screen name="TaskDetails" component={TaskDetails} />
      <Stack.Screen name="WakeUpScreen" component={WakeUpScreen} />
      <Stack.Screen
        name="AttendanceMarkScreen"
        component={AttendanceMarkScreen}
      />
      <Stack.Screen name="ChatConvoScreen" component={ChatConvoScreen} />
      <Stack.Screen name="GroupChatScreen" component={GroupChatScreen} />
      <Stack.Screen name="LeaveManagement" component={LeaveManagement} />
      <Stack.Screen name="AllEmployeeList" component={AllEmployeeList} />
      <Stack.Screen name="EmployeeProfile" component={EmployeeProfile} />
      <Stack.Screen name="ProjectListScreen" component={ProjectListScreen} />
      <Stack.Screen name="MyEarnings" component={MyEarnings} />
      <Stack.Screen
        name="ProjectDetailsScreen"
        component={ProjectDetailsScreen}
      />
      <Stack.Screen name="TaskHistory" component={TaskHistory} />
      <Stack.Screen name="DigiAssets" component={DigiAssets} />
      <Stack.Screen name="ChatProfileScreen" component={ChatProfileScreen} />
      <Stack.Screen name="PayrollEmpList" component={PayrollEmpList} />
      <Stack.Screen name="PayrollMonthLog" component={PayrollMonthLog} />
      <Stack.Screen name="HolidayManagement" component={HolidayManagement} />
      <Stack.Screen name="TaskAnalytics" component={TaskAnalytics} />
      <Stack.Screen
        name="TaskManagementAdmin"
        component={TaskManagementAdmin}
      />
      <Stack.Screen name="PolicyDetails" component={PolicyDetails} />
      <Stack.Screen
        name="PolicyManagement"
        component={PolicyManagementScreen}
      />
      <Stack.Screen name="RateCalculation" component={RateCalculationScreen} />
      <Stack.Screen
        name="ApproveLeaveManagement"
        component={ApproveLeaveManagement}
      />
      <Stack.Screen name="TrainingMaterial" component={TrainingMaterial} />
            <Stack.Screen name="Employeepayrollscreen" component={Employeepayrollscreen} />
       <Stack.Screen name="CollectionAreas" component={CollectionAreas}/>  
       <Stack.Screen name="AdminAttendanceDetails" component={AdminAttendanceDetails}/>  
       <Stack.Screen name="AdminEmployeeAttendanceDetail" component={AdminEmployeeAttendanceDetail}/>
       <Stack.Screen name="TaskMessages" component={TaskMessages} />
       <Stack.Screen name="ForwardScreen" component={ForwardScreen} />

    </Stack.Navigator> 
  );
}
