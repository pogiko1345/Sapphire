import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============ IMPORT ALL SCREENS ============
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import StudentRegisterScreen from "./screens/StudentRegisterScreen";
import StaffRegisterScreen from "./screens/StaffRegisterScreen";
import SecurityRegisterScreen from "./screens/SecurityRegisterScreen";
import UserDashboardScreen from "./screens/UserDashboardScreen";
import SecurityDashboardScreen from "./screens/SecurityDashboardScreen";
import AdminDashboardScreen from "./screens/AdminDashboardScreen";
import ProfileScreen from "./screens/ProfileScreen";
import AccessLogScreen from "./screens/AccessLogScreen";
import NFCScanScreen from "./screens/NFCScanScreen";

// ============ ADMIN MANAGEMENT SCREENS ============
import UserManagementScreen from "./screens/UserManagementScreen";
import NFCManagementScreen from "./screens/NFCManagementScreen";
import ReportsScreen from "./screens/ReportsScreen";
import SecurityLogsScreen from "./screens/SecurityLogsScreen";
import SettingsScreen from "./screens/SettingsScreen";

import ApiService from "./utils/ApiService";

const Stack = createNativeStackNavigator();

const getInitialRoute = (user) => {
  if (!user) return "Login";
  switch (user.role) {
    case "security":
      return "SecurityDashboard";
    case "admin":
      return "AdminDashboard";
    default:
      return "UserDashboard";
  }
};

let logoutCallback = null;

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewRegistration, setIsNewRegistration] = useState(false);

  useEffect(() => {
    checkAuthStatus();
    
    logoutCallback = () => {
      console.log("Global logout triggered from App.js");
      setCurrentUser(null);
      setIsLoading(false);
    };
    
    return () => {
      logoutCallback = null;
    };
  }, []);

  const checkAuthStatus = async () => {
    try {
      const registrationFlag = await AsyncStorage.getItem('isNewRegistration');
      
      if (registrationFlag === 'true') {
        console.log("New registration flow detected - staying on auth screens");
        setIsNewRegistration(true);
        setCurrentUser(null);
        await AsyncStorage.removeItem('isNewRegistration');
        setIsLoading(false);
        return;
      }
      
      const user = await ApiService.getCurrentUser();
      console.log("App.js checkAuthStatus - User found:", user ? "Yes" : "No");
      setCurrentUser(user || null);
    } catch (error) {
      console.error("Auth check error:", error);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F5F7FA" }}>
        <ActivityIndicator size="large" color="#0A3D91" />
        <Text style={{ marginTop: 10, color: "#6B7280" }}>Loading SafePass...</Text>
      </View>
    );
  }

  let initialRoute = "Login";
  if (!isNewRegistration && currentUser) {
    initialRoute = getInitialRoute(currentUser);
  }
  
  console.log("App.js initialRoute:", initialRoute, "isNewRegistration:", isNewRegistration);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ 
          headerShown: false, 
          animation: Platform.OS === "web" ? "none" : "slide_from_right" 
        }}
      >
        {/* ============ AUTH SCREENS ============ */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="StudentRegister" component={StudentRegisterScreen} />
        <Stack.Screen name="StaffRegister" component={StaffRegisterScreen} />
        <Stack.Screen name="SecurityRegister" component={SecurityRegisterScreen} />

        {/* ============ DASHBOARD SCREENS ============ */}
        <Stack.Screen name="UserDashboard">
          {(props) => <UserDashboardScreen {...props} onLogout={() => setCurrentUser(null)} />}
        </Stack.Screen>
        <Stack.Screen name="SecurityDashboard">
          {(props) => <SecurityDashboardScreen {...props} onLogout={() => setCurrentUser(null)} />}
        </Stack.Screen>
        <Stack.Screen name="AdminDashboard">
          {(props) => <AdminDashboardScreen {...props} onLogout={() => setCurrentUser(null)} />}
        </Stack.Screen>

        {/* ============ COMMON SCREENS ============ */}
        <Stack.Screen name="Profile">
          {(props) => <ProfileScreen {...props} onLogout={() => setCurrentUser(null)} />}
        </Stack.Screen>
        <Stack.Screen name="AccessLog" component={AccessLogScreen} />
        <Stack.Screen name="NFCScan" component={NFCScanScreen} />

        {/* ============ ADMIN MANAGEMENT SCREENS ============ */}
        <Stack.Screen name="UserManagement" component={UserManagementScreen} />
        <Stack.Screen name="NFCManagement" component={NFCManagementScreen} />
        <Stack.Screen name="Reports" component={ReportsScreen} />
        <Stack.Screen name="SecurityLogs" component={SecurityLogsScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export const triggerGlobalLogout = () => {
  if (logoutCallback) {
    logoutCallback();
  }
};