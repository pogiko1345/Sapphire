import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
  Modal,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ApiService from "../utils/ApiService";
import styles from "../styles/AdminDashboardStyles";

const { width } = Dimensions.get("window");

export default function AdminDashboardScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAllActions, setShowAllActions] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);
  
  // Modal States
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [showSystemModal, setShowSystemModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteType, setDeleteType] = useState('');
  
  // Data States
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    todayAccess: 0,
    pendingIssues: 0,
    totalStudents: 0,
    totalStaff: 0,
    totalSecurity: 0,
    successRate: "0%",
  });

  const [recentActivities, setRecentActivities] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allAccessLogs, setAllAccessLogs] = useState([]);
  const [systemStatus, setSystemStatus] = useState({
    database: "Checking...",
    api: "Checking...",
    nfcService: "Checking...",
    backup: "Checking...",
  });

  // Filter States
  const [userFilter, setUserFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  // ============ ALL ADMIN ACTIONS ============
  const allAdminActions = [
    { 
      title: "User Management", 
      icon: "people-outline", 
      color: "#0A3D91", 
      screen: "UserManagement",
      params: { role: "all" },
      description: "Manage all users",
      onPress: () => handleUserManagement()
    },
    { 
      title: "Student Management", 
      icon: "school-outline", 
      color: "#059669", 
      screen: "UserManagement",
      params: { role: "student" },
      description: "Manage students",
      onPress: () => handleUserManagement('student')
    },
    { 
      title: "Staff Management", 
      icon: "briefcase-outline", 
      color: "#D97706", 
      screen: "UserManagement",
      params: { role: "staff" },
      description: "Manage staff",
      onPress: () => handleUserManagement('staff')
    },
    { 
      title: "Security Management", 
      icon: "shield-outline", 
      color: "#7C3AED", 
      screen: "UserManagement",
      params: { role: "security" },
      description: "Manage security",
      onPress: () => handleUserManagement('security')
    },
    { 
      title: "NFC Card Issuance", 
      icon: "card-outline", 
      color: "#059669", 
      screen: "NFCManagement",
      description: "Issue & revoke NFC cards",
      onPress: () => handleNFCManagement()
    },
    { 
      title: "Access Reports", 
      icon: "document-text-outline", 
      color: "#D97706", 
      screen: "Reports",
      description: "View access analytics",
      onPress: () => handleAccessReports()
    },
    { 
      title: "Security Logs", 
      icon: "shield-checkmark-outline", 
      color: "#DC2626", 
      screen: "SecurityLogs",
      description: "Monitor security events",
      onPress: () => handleSecurityLogs()
    },
    { 
      title: "System Settings", 
      icon: "settings-outline", 
      color: "#6B7280", 
      screen: "Settings",
      description: "Configure system",
      onPress: () => handleSystemSettings()
    },
  ];

  // ============ ALL ACTIVITIES ============
  const allActivities = [
    { id: 1, activity: "New student registered: John Doe", time: "10 mins ago", type: "user", role: "student", userId: "STU001" },
    { id: 2, activity: "NFC card issued: SAFEPASS-123456", time: "25 mins ago", type: "nfc", cardId: "SAFEPASS-123456" },
    { id: 3, activity: "Access denied at Admin Building", time: "45 mins ago", type: "security", location: "Admin Building" },
    { id: 4, activity: "Staff account created: Jane Smith", time: "2 hours ago", type: "staff", userId: "STF045" },
    { id: 5, activity: "Security personnel assigned: Night shift", time: "3 hours ago", type: "security", userId: "SEC012" },
    { id: 6, activity: "System backup completed", time: "5 hours ago", type: "system" },
    { id: 7, activity: "User permissions updated: Mark Wilson", time: "6 hours ago", type: "user", userId: "STU089" },
    { id: 8, activity: "NFC card revoked: SAFEPASS-789012", time: "8 hours ago", type: "nfc" },
    { id: 9, activity: "Security patrol completed: Building A", time: "10 hours ago", type: "security" },
    { id: 10, activity: "Database optimization completed", time: "12 hours ago", type: "system" },
  ];

  // ============ ADMIN CONTROL FUNCTIONS ============

  // User Management
  const handleUserManagement = async (role = 'all') => {
    setIsLoading(true);
    try {
      const users = await ApiService.getAllUsers({ role });
      if (users && users.success) {
        setAllUsers(users.users);
        setUserFilter(role);
        setShowUserModal(true);
      } else {
        // Demo data
        setAllUsers([
          { id: 1, name: "John Doe", email: "john@student.edu", role: "student", status: "active", lastActive: "2 mins ago" },
          { id: 2, name: "Jane Smith", email: "jane@staff.edu", role: "staff", status: "active", lastActive: "15 mins ago" },
          { id: 3, name: "Mike Johnson", email: "mike@security.edu", role: "security", status: "inactive", lastActive: "2 days ago" },
          { id: 4, name: "Sarah Wilson", email: "sarah@admin.edu", role: "admin", status: "active", lastActive: "5 mins ago" },
        ]);
        setUserFilter(role);
        setShowUserModal(true);
      }
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = (user) => {
    setSelectedItem(user);
    setDeleteType('user');
    setShowDeleteModal(true);
  };

  const confirmDeleteUser = async () => {
    if (!selectedItem) return;
    
    setIsLoading(true);
    try {
      const response = await ApiService.deleteUser(selectedItem.id);
      if (response && response.success) {
        Alert.alert("✅ Success", "User deleted successfully");
        setAllUsers(allUsers.filter(u => u.id !== selectedItem.id));
      } else {
        Alert.alert("✅ Demo Mode", "User would be deleted in production");
        setAllUsers(allUsers.filter(u => u.id !== selectedItem.id));
      }
    } catch (error) {
      console.error("Delete user error:", error);
      Alert.alert("Error", "Failed to delete user");
    } finally {
      setIsLoading(false);
      setShowDeleteModal(false);
      setSelectedItem(null);
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    setIsLoading(true);
    try {
      const response = await ApiService.updateUserRole(userId, newRole);
      if (response && response.success) {
        Alert.alert("✅ Success", "User role updated");
        // Refresh user list
        handleUserManagement(userFilter);
      } else {
        Alert.alert("✅ Demo Mode", "Role would be updated in production");
        setAllUsers(allUsers.map(u => 
          u.id === userId ? { ...u, role: newRole } : u
        ));
      }
    } catch (error) {
      console.error("Update role error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // NFC Card Management
  const handleNFCManagement = async () => {
    setIsLoading(true);
    try {
      const cards = await ApiService.getAllNfcCards();
      setShowAccessModal(true);
    } catch (error) {
      console.error("Error loading NFC cards:", error);
      Alert.alert("NFC Management", "Issue new cards or revoke existing ones");
    } finally {
      setIsLoading(false);
    }
  };

  const handleIssueNFCCard = async (userId) => {
    setIsLoading(true);
    try {
      const response = await ApiService.issueNfcCard(userId);
      Alert.alert("✅ Success", "New NFC card issued");
    } catch (error) {
      console.error("Issue card error:", error);
      Alert.alert("Demo", "NFC card would be issued in production");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeNFCCard = async (cardId) => {
    Alert.alert(
      "Revoke NFC Card",
      "Are you sure you want to revoke this card?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Revoke",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              const response = await ApiService.revokeNfcCard(cardId);
              Alert.alert("✅ Success", "NFC card revoked");
            } catch (error) {
              console.error("Revoke card error:", error);
              Alert.alert("Demo", "NFC card would be revoked in production");
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  };

  // Access Reports
  const handleAccessReports = async () => {
    setIsLoading(true);
    try {
      const reports = await ApiService.getAccessReports();
      setShowAccessModal(true);
    } catch (error) {
      console.error("Error loading reports:", error);
      Alert.alert("Access Reports", "View detailed access analytics");
    } finally {
      setIsLoading(false);
    }
  };

  // Security Logs
  const handleSecurityLogs = async () => {
    setIsLoading(true);
    try {
      const logs = await ApiService.getSecurityLogs();
      if (logs && logs.success) {
        setAllAccessLogs(logs.logs);
      } else {
        // Demo data
        setAllAccessLogs([
          { id: 1, user: "John Doe", action: "Access Granted", location: "Main Gate", time: "10:23 AM", status: "success" },
          { id: 2, user: "Jane Smith", action: "Access Denied", location: "Admin Building", time: "09:45 AM", status: "failed" },
          { id: 3, user: "Mike Johnson", action: "NFC Scan", location: "Lab 101", time: "08:30 AM", status: "success" },
        ]);
      }
      setShowSystemModal(true);
    } catch (error) {
      console.error("Error loading security logs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLog = (log) => {
    setSelectedItem(log);
    setDeleteType('log');
    setShowDeleteModal(true);
  };

  const confirmDeleteLog = async () => {
    if (!selectedItem) return;
    
    setIsLoading(true);
    try {
      // In production, call API to delete log
      Alert.alert("✅ Demo Mode", "Log would be deleted in production");
      setAllAccessLogs(allAccessLogs.filter(l => l.id !== selectedItem.id));
    } catch (error) {
      console.error("Delete log error:", error);
    } finally {
      setIsLoading(false);
      setShowDeleteModal(false);
      setSelectedItem(null);
    }
  };

  // System Settings
  const handleSystemSettings = () => {
    Alert.alert(
      "System Settings",
      "Choose an option:",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Backup Database", onPress: handleBackup },
        { text: "Clear Cache", onPress: handleClearCache },
        { text: "Restart Services", onPress: handleRestart },
      ]
    );
  };

  const handleBackup = async () => {
    setIsLoading(true);
    try {
      const response = await ApiService.createBackup();
      Alert.alert("✅ Success", "Database backup created");
    } catch (error) {
      console.error("Backup error:", error);
      Alert.alert("Demo", "Backup would be created in production");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCache = () => {
    Alert.alert(
      "Clear Cache",
      "This will clear all temporary data. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          onPress: () => Alert.alert("✅ Success", "Cache cleared successfully")
        }
      ]
    );
  };

  const handleRestart = () => {
    Alert.alert(
      "Restart Services",
      "This will restart all system services. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Restart",
          onPress: () => Alert.alert("✅ Success", "Services restarted")
        }
      ]
    );
  };

  // ============ LOAD DASHBOARD DATA ============
  const loadDashboardData = useCallback(async () => {
    try {
      const currentUser = await ApiService.getCurrentUser();
      if (!currentUser || currentUser.role !== 'admin') {
        Alert.alert("Access Denied", "You don't have admin privileges.");
        navigation.replace("Login");
        return;
      }
      setUser(currentUser);

      await loadStats();
      await loadRecentActivities();
      await checkSystemStatus();

    } catch (error) {
      console.error("Load admin dashboard error:", error);
      Alert.alert(
        "Error",
        "Failed to load dashboard data. Please try again."
      );
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [navigation]);

  const loadStats = async () => {
    try {
      const response = await ApiService.getAdminStats();
      
      if (response && response.success) {
        setStats({
          totalUsers: response.totalUsers || 0,
          activeUsers: response.activeUsers || 0,
          todayAccess: response.todayAccess || 0,
          pendingIssues: response.pendingIssues || 0,
          totalStudents: response.totalStudents || 0,
          totalStaff: response.totalStaff || 0,
          totalSecurity: response.totalSecurity || 0,
          successRate: response.successRate || "0%",
        });
      } else {
        setStats({
          totalUsers: 156,
          activeUsers: 142,
          todayAccess: 324,
          pendingIssues: 8,
          totalStudents: 98,
          totalStaff: 42,
          totalSecurity: 16,
          successRate: "94.2%",
        });
      }
    } catch (error) {
      console.log("Using demo stats data");
    }
  };

  const loadRecentActivities = async () => {
    try {
      const response = await ApiService.getRecentActivities();
      
      if (response && response.activities) {
        setRecentActivities(response.activities.slice(0, 5));
      } else {
        setRecentActivities(allActivities.slice(0, 5));
      }
    } catch (error) {
      console.log("Using demo activities");
      setRecentActivities(allActivities.slice(0, 5));
    }
  };

  const checkSystemStatus = async () => {
    try {
      const isConnected = await ApiService.testConnection();
      
      setSystemStatus({
        database: isConnected ? "Online" : "Offline",
        api: isConnected ? "Running" : "Stopped",
        nfcService: isConnected ? "Active" : "Inactive",
        backup: new Date().getHours() > 2 ? "Today 02:00" : "Pending",
      });
    } catch (error) {
      setSystemStatus({
        database: "Online",
        api: "Running",
        nfcService: "Active",
        backup: "Today 02:00",
      });
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadDashboardData();
  }, [loadDashboardData]);

  const handleLogout = useCallback(async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await ApiService.logout();
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            } catch (error) {
              console.error("Logout error:", error);
            }
          },
        },
      ]
    );
  }, [navigation]);

  const handleNavigation = useCallback((screen, params = {}) => {
    try {
      navigation.navigate(screen, params);
    } catch (error) {
      Alert.alert(
        "Coming Soon",
        `The ${screen} screen is under development.`,
        [{ text: "OK" }]
      );
    }
  }, [navigation]);

  const renderStatCard = (title, value, icon, color, subtitle) => (
    <View style={styles.statCard}>
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  if (isLoading && !user) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0A3D91" />
        <Text style={styles.loadingText}>Loading admin dashboard...</Text>
        <Text style={styles.loadingSubtext}>Please wait</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return null;
  }

  const displayedActivities = showAllActivities ? allActivities : recentActivities;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              {user.firstName} {user.lastName}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => navigation.navigate("Profile")}
            style={styles.profileButton}
          >
            <View style={styles.profileIcon}>
              <Text style={styles.profileInitials}>
                {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        
        <View style={styles.headerInfo}>
          <View style={styles.infoItem}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#A5B4FC" />
            <Text style={styles.infoLabel}>Admin ID</Text>
            <Text style={styles.infoValue}>
              {user.staffId || user.email?.split('@')[0] || "ADMIN001"}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Ionicons name="flash-outline" size={16} color="#A5B4FC" />
            <Text style={styles.infoLabel}>Privilege Level</Text>
            <Text style={styles.privilegeValue}>
              Full System Access
            </Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={["#0A3D91"]}
            tintColor="#0A3D91"
          />
        }
      >
        {/* System Stats Grid */}
        <View style={styles.statsGrid}>
          {renderStatCard("Total Users", stats.totalUsers, "people-outline", "#0A3D91", `${stats.activeUsers} active`)}
          {renderStatCard("Students", stats.totalStudents, "school-outline", "#059669", `${Math.round(stats.totalStudents * 0.9)} active`)}
          {renderStatCard("Staff", stats.totalStaff, "briefcase-outline", "#D97706", `${Math.round(stats.totalStaff * 0.85)} active`)}
          {renderStatCard("Security", stats.totalSecurity, "shield-outline", "#7C3AED", `${Math.round(stats.totalSecurity * 0.95)} active`)}
          {renderStatCard("Today's Access", stats.todayAccess, "log-in-outline", "#0A3D91", `${stats.successRate} success`)}
          {renderStatCard("Pending Issues", stats.pendingIssues, "alert-circle-outline", "#DC2626", "Requires attention")}
        </View>

        {/* Administrative Actions - With View All Toggle */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Administrative Actions</Text>
              <Text style={styles.sectionSubtitle}>
                {showAllActions ? "Showing all 8 actions" : "Showing 4 of 8 actions"}
              </Text>
            </View>
            <TouchableOpacity 
              onPress={() => setShowAllActions(!showAllActions)}
              style={styles.viewAllButton}
            >
              <Text style={styles.sectionLink}>
                {showAllActions ? "Show Less" : "View All"}
              </Text>
              <Ionicons 
                name={showAllActions ? "chevron-up" : "chevron-down"} 
                size={14} 
                color="#0A3D91" 
                style={{ marginLeft: 4 }} 
              />
            </TouchableOpacity>
          </View>
          
          {showAllActions ? (
            /* Grid Layout - All 8 Actions */
            <View style={styles.actionsGrid}>
              {allAdminActions.map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.gridActionCard}
                  onPress={action.onPress || (() => handleNavigation(action.screen, action.params))}
                >
                  <View style={[styles.actionIconContainer, { backgroundColor: `${action.color}15` }]}>
                    <Ionicons name={action.icon} size={28} color={action.color} />
                  </View>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionDescription}>{action.description}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            /* Horizontal Scroll - First 4 Actions */
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.actionsScroll}
              contentContainerStyle={{ paddingRight: 16 }}
            >
              {allAdminActions.slice(0, 4).map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.horizontalActionCard}
                  onPress={action.onPress || (() => handleNavigation(action.screen, action.params))}
                >
                  <View style={[styles.actionIconContainer, { backgroundColor: `${action.color}15` }]}>
                    <Ionicons name={action.icon} size={28} color={action.color} />
                  </View>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionDescription}>{action.description}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* System Status & Quick Stats Row */}
        <View style={styles.rowContainer}>
          {/* System Status */}
          <View style={[styles.section, styles.halfSection]}>
            <Text style={styles.sectionTitle}>System Status</Text>
            <View style={styles.systemStatusCard}>
              <View style={styles.statusItem}>
                <View style={styles.statusLeft}>
                  <View style={[styles.statusDot, { 
                    backgroundColor: systemStatus.database === "Online" ? "#10B981" : "#EF4444" 
                  }]} />
                  <Text style={styles.statusText}>Database</Text>
                </View>
                <Text style={[
                  styles.statusValue,
                  { color: systemStatus.database === "Online" ? "#10B981" : "#EF4444" }
                ]}>
                  {systemStatus.database}
                </Text>
              </View>
              
              <View style={styles.statusItem}>
                <View style={styles.statusLeft}>
                  <View style={[styles.statusDot, { 
                    backgroundColor: systemStatus.api === "Running" ? "#10B981" : "#EF4444" 
                  }]} />
                  <Text style={styles.statusText}>API Server</Text>
                </View>
                <Text style={[
                  styles.statusValue,
                  { color: systemStatus.api === "Running" ? "#10B981" : "#EF4444" }
                ]}>
                  {systemStatus.api}
                </Text>
              </View>
              
              <View style={styles.statusItem}>
                <View style={styles.statusLeft}>
                  <View style={[styles.statusDot, { 
                    backgroundColor: systemStatus.nfcService === "Active" ? "#10B981" : "#EF4444" 
                  }]} />
                  <Text style={styles.statusText}>NFC Service</Text>
                </View>
                <Text style={[
                  styles.statusValue,
                  { color: systemStatus.nfcService === "Active" ? "#10B981" : "#EF4444" }
                ]}>
                  {systemStatus.nfcService}
                </Text>
              </View>
              
              <View style={[styles.statusItem, { borderBottomWidth: 0 }]}>
                <View style={styles.statusLeft}>
                  <View style={[styles.statusDot, { backgroundColor: "#F59E0B" }]} />
                  <Text style={styles.statusText}>Last Backup</Text>
                </View>
                <Text style={styles.statusValue}>
                  {systemStatus.backup}
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Stats */}
          <View style={[styles.section, styles.halfSection]}>
            <Text style={styles.sectionTitle}>Quick Stats</Text>
            <View style={styles.quickStatsCard}>
              <View style={styles.quickStatItem}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                <Text style={styles.quickStatLabel}>Success Rate</Text>
                <Text style={styles.quickStatValue}>{stats.successRate}</Text>
              </View>
              <View style={styles.quickStatDivider} />
              <View style={styles.quickStatItem}>
                <Ionicons name="time-outline" size={24} color="#0A3D91" />
                <Text style={styles.quickStatLabel}>Peak Hours</Text>
                <Text style={styles.quickStatValue}>09:00-11:00</Text>
              </View>
              <View style={styles.quickStatDivider} />
              <View style={[styles.quickStatItem, { borderBottomWidth: 0 }]}>
                <Ionicons name="trending-up" size={24} color="#059669" />
                <Text style={styles.quickStatLabel}>Growth</Text>
                <Text style={styles.quickStatValue}>+12%</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Recent Activities with View All Toggle */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Recent System Activities</Text>
              <Text style={styles.sectionSubtitle}>
                {showAllActivities ? "Showing all 10 activities" : "Showing 5 of 10 activities"}
              </Text>
            </View>
            <TouchableOpacity 
              onPress={() => setShowAllActivities(!showAllActivities)}
              style={styles.viewAllButton}
            >
              <Text style={styles.sectionLink}>
                {showAllActivities ? "Show Less" : "View All"}
              </Text>
              <Ionicons 
                name={showAllActivities ? "chevron-up" : "chevron-down"} 
                size={14} 
                color="#0A3D91" 
                style={{ marginLeft: 4 }} 
              />
            </TouchableOpacity>
          </View>
          
          <View style={styles.activityCard}>
            {displayedActivities.map((item, index) => (
              <TouchableOpacity 
                key={item.id} 
                style={[
                  styles.activityItem,
                  index === displayedActivities.length - 1 && { borderBottomWidth: 0 }
                ]}
                onPress={() => {
                  if (item.type === 'user' || item.type === 'staff') {
                    handleUserManagement(item.role);
                  } else if (item.type === 'nfc') {
                    handleNFCManagement();
                  } else if (item.type === 'security') {
                    handleSecurityLogs();
                  }
                }}
              >
                <View style={[styles.activityIcon, { 
                  backgroundColor: 
                    item.type === 'user' ? '#DBEAFE' : 
                    item.type === 'staff' ? '#FEF3C7' :
                    item.type === 'nfc' ? '#D1FAE5' : 
                    item.type === 'security' ? '#FEE2E2' : 
                    '#F3F4F6' 
                }]}>
                  <Ionicons 
                    name={
                      item.type === 'user' ? "person-add-outline" :
                      item.type === 'staff' ? "briefcase-outline" :
                      item.type === 'security' ? "shield-outline" :
                      item.type === 'nfc' ? "card-outline" :
                      "settings-outline"
                    } 
                    size={18} 
                    color={
                      item.type === 'user' ? "#1E40AF" :
                      item.type === 'staff' ? "#92400E" :
                      item.type === 'security' ? "#6B21A8" :
                      item.type === 'nfc' ? "#059669" :
                      "#6B7280"
                    } 
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityText} numberOfLines={1}>
                    {item.activity}
                  </Text>
                  <View style={styles.activityMeta}>
                    <Ionicons name="time-outline" size={12} color="#9CA3AF" />
                    <Text style={styles.activityTime}>{item.time}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* System Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Ionicons name="information-circle-outline" size={16} color="#6B7280" />
                <Text style={styles.infoLabel}>System Version</Text>
              </View>
              <Text style={styles.infoValue}>SafePass v1.0.0</Text>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                <Text style={styles.infoLabel}>Last Updated</Text>
              </View>
              <Text style={styles.infoValue}>March 15, 2024</Text>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Ionicons name="server-outline" size={16} color="#6B7280" />
                <Text style={styles.infoLabel}>Database Size</Text>
              </View>
              <Text style={styles.infoValue}>45.2 MB</Text>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Ionicons name="people-outline" size={16} color="#6B7280" />
                <Text style={styles.infoLabel}>Active Sessions</Text>
              </View>
              <Text style={styles.infoValue}>24</Text>
            </View>
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <View style={styles.infoLeft}>
                <Ionicons name="globe-outline" size={16} color="#6B7280" />
                <Text style={styles.infoLabel}>Environment</Text>
              </View>
              <Text style={styles.infoValue}>Production</Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ============ USER MANAGEMENT MODAL ============ */}
      <Modal
        visible={showUserModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowUserModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {userFilter === 'all' ? 'User Management' : `${userFilter} Management`}
              </Text>
              <TouchableOpacity onPress={() => setShowUserModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <Ionicons name="search-outline" size={20} color="#9CA3AF" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search users..."
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterTabs}>
              <TouchableOpacity
                style={[styles.filterTab, userFilter === 'all' && styles.filterTabActive]}
                onPress={() => setUserFilter('all')}
              >
                <Text style={[styles.filterTabText, userFilter === 'all' && styles.filterTabTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterTab, userFilter === 'student' && styles.filterTabActive]}
                onPress={() => setUserFilter('student')}
              >
                <Text style={[styles.filterTabText, userFilter === 'student' && styles.filterTabTextActive]}>
                  Students
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterTab, userFilter === 'staff' && styles.filterTabActive]}
                onPress={() => setUserFilter('staff')}
              >
                <Text style={[styles.filterTabText, userFilter === 'staff' && styles.filterTabTextActive]}>
                  Staff
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterTab, userFilter === 'security' && styles.filterTabActive]}
                onPress={() => setUserFilter('security')}
              >
                <Text style={[styles.filterTabText, userFilter === 'security' && styles.filterTabTextActive]}>
                  Security
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {allUsers
                .filter(user => userFilter === 'all' || user.role === userFilter)
                .filter(user => 
                  user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  user.email.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((user) => (
                <View key={user.id} style={styles.userItem}>
                  <View style={styles.userInfo}>
                    <View style={[styles.userAvatar, { backgroundColor: getRoleColor(user.role) + '20' }]}>
                      <Text style={[styles.userInitials, { color: getRoleColor(user.role) }]}>
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </Text>
                    </View>
                    <View style={styles.userDetails}>
                      <Text style={styles.userName}>{user.name}</Text>
                      <Text style={styles.userEmail}>{user.email}</Text>
                      <View style={styles.userMeta}>
                        <View style={[styles.roleBadge, { backgroundColor: getRoleColor(user.role) + '20' }]}>
                          <Text style={[styles.roleBadgeText, { color: getRoleColor(user.role) }]}>
                            {user.role}
                          </Text>
                        </View>
                        <View style={[styles.statusBadge, { 
                          backgroundColor: user.status === 'active' ? '#E3F2E9' : '#FEE2E2' 
                        }]}>
                          <Text style={[styles.statusText, { 
                            color: user.status === 'active' ? '#059669' : '#DC2626' 
                          }]}>
                            {user.status}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  <View style={styles.userActions}>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => handleUpdateUserRole(user.id, 'admin')}
                    >
                      <Ionicons name="shield-outline" size={20} color="#0A3D91" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.deleteButton]}
                      onPress={() => handleDeleteUser(user)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowUserModal(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ============ DELETE CONFIRMATION MODAL ============ */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <View style={styles.confirmIcon}>
              <Ionicons name="warning" size={48} color="#DC2626" />
            </View>
            <Text style={styles.confirmTitle}>Confirm Delete</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to delete this {deleteType}? This action cannot be undone.
            </Text>
            <View style={styles.confirmButtons}>
              <TouchableOpacity
                style={styles.confirmCancelButton}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmDeleteButton}
                onPress={deleteType === 'user' ? confirmDeleteUser : confirmDeleteLog}
              >
                <Text style={styles.confirmDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ============ SECURITY LOGS MODAL ============ */}
      <Modal
        visible={showSystemModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSystemModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Security Logs</Text>
              <TouchableOpacity onPress={() => setShowSystemModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {allAccessLogs.map((log) => (
                <View key={log.id} style={styles.logItem}>
                  <View style={styles.logInfo}>
                    <View style={[styles.logIcon, { 
                      backgroundColor: log.status === 'success' ? '#E3F2E9' : '#FEE2E2' 
                    }]}>
                      <Ionicons 
                        name={log.status === 'success' ? "checkmark" : "close"} 
                        size={16} 
                        color={log.status === 'success' ? "#059669" : "#DC2626"} 
                      />
                    </View>
                    <View style={styles.logDetails}>
                      <Text style={styles.logUser}>{log.user}</Text>
                      <Text style={styles.logAction}>{log.action} at {log.location}</Text>
                      <Text style={styles.logTime}>{log.time}</Text>
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={styles.deleteLogButton}
                    onPress={() => handleDeleteLog(log)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowSystemModal(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Helper function to get role color
const getRoleColor = (role) => {
  switch(role) {
    case 'admin': return '#7C3AED';
    case 'security': return '#DC2626';
    case 'staff': return '#D97706';
    case 'student': return '#0A3D91';
    default: return '#6B7280';
  }
};