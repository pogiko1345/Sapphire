import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StatusBar,
  Platform,
  Modal,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ApiService from "../utils/ApiService";
import dashboardStyles from "../styles/UserDashboardStyles";

export default function UserDashboardScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalAccess: 0,
    grantedAccess: 0,
    deniedAccess: 0,
    successRate: "0%"
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [recentLogs, setRecentLogs] = useState([]);
  const [showHelpModal, setShowHelpModal] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await ApiService.getCurrentUser();
      if (!currentUser) {
        navigation.replace("Login");
        return;
      }
      setUser(currentUser);

      const statsData = await ApiService.getStats();
      setStats(statsData);

      const logsData = await ApiService.getAccessLogs(1, 5);
      setRecentLogs(logsData.accessLogs || []);

      await ApiService.getProfile();
    } catch (error) {
      console.error("Load user data error:", error);
      Alert.alert("Error", "Failed to load user data");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUserData();
  };

  const handleNFCSimulate = async () => {
    try {
      const response = await ApiService.simulateNfcScan("Main Gate", "entry");
      Alert.alert(
        response.status === "granted" ? "✅ Access Granted" : "❌ Access Denied",
        response.message
      );
      loadUserData();
    } catch (error) {
      Alert.alert("Error", "Failed to simulate NFC scan");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // ============ ASSISTANCE FUNCTIONS ============
  const handleHelpPress = () => {
    setShowHelpModal(true);
  };

  const closeHelpModal = () => {
    setShowHelpModal(false);
  };

  const handleEmailSupport = () => {
    Linking.openURL('mailto:support@sapphireaviation.edu');
    setShowHelpModal(false);
  };

  const handleCallSupport = () => {
    Linking.openURL('tel:+1234567890');
    setShowHelpModal(false);
  };

  const handleChatSupport = () => {
    Alert.alert(
      "Live Chat",
      "Connecting you to a support representative...",
      [{ text: "OK" }]
    );
    setShowHelpModal(false);
  };

  if (isLoading && !user) {
    return (
      <SafeAreaView style={dashboardStyles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
        <ActivityIndicator size="large" color="#0A3D91" />
        <Text style={dashboardStyles.loadingText}>Loading your dashboard...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return null;
  }

  const quickActions = [
    { 
      title: "NFC Scan", 
      subtitle: "Tap to access",
      icon: "scan-outline", 
      onPress: () => navigation.navigate("NFCScan"),
      color: "#0A3D91",
      bgColor: "#E6F0FF"
    },
    { 
      title: "Access Logs", 
      subtitle: "View history",
      icon: "time-outline", 
      onPress: () => navigation.navigate("AccessLog"),
      color: "#059669",
      bgColor: "#E3F2E9"
    },
    { 
      title: "My Profile", 
      subtitle: "Edit details",
      icon: "person-outline", 
      onPress: () => navigation.navigate("Profile"),
      color: "#7C3AED",
      bgColor: "#F3E8FF"
    },
    { 
      title: "Quick Test", 
      subtitle: "Main Gate",
      icon: "flash-outline", 
      onPress: handleNFCSimulate,
      color: "#D97706",
      bgColor: "#FEF3C7"
    },
  ];

  return (
    <SafeAreaView style={dashboardStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
      
      <ScrollView 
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
        {/* Welcome Header */}
        <View style={dashboardStyles.header}>
          <View style={dashboardStyles.headerTop}>
            <View>
              <Text style={dashboardStyles.greeting}>{getGreeting()},</Text>
              <View style={dashboardStyles.nameContainer}>
                <Text style={dashboardStyles.userName}>
                  {user.firstName} {user.lastName}
                </Text>
                <View style={dashboardStyles.roleBadge}>
                  <Text style={dashboardStyles.roleText}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </Text>
                </View>
              </View>
            </View>
            
            <TouchableOpacity 
              onPress={() => navigation.navigate("Profile")}
              style={dashboardStyles.profileButton}
            >
              <View style={dashboardStyles.profileAvatar}>
                <Text style={dashboardStyles.avatarInitials}>
                  {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* NFC Card Preview */}
          <TouchableOpacity 
            style={dashboardStyles.nfcCard}
            onPress={() => navigation.navigate("NFCScan")}
            activeOpacity={0.9}
          >
            <View style={dashboardStyles.nfcCardHeader}>
              <View style={dashboardStyles.nfcIconContainer}>
                <Ionicons name="card" size={24} color="#FFFFFF" />
              </View>
              <View style={dashboardStyles.nfcStatus}>
                <View style={dashboardStyles.statusDot} />
                <Text style={dashboardStyles.statusText}>Active</Text>
              </View>
            </View>
            
            <Text style={dashboardStyles.nfcCardNumber}>
              {user.nfcCardId || "SAFEPASS-XXXX-XXXX"}
            </Text>
            
            <View style={dashboardStyles.nfcCardFooter}>
              <View>
                <Text style={dashboardStyles.nfcLabel}>Card Holder</Text>
                <Text style={dashboardStyles.nfcValue}>
                  {user.firstName} {user.lastName}
                </Text>
              </View>
              <View>
                <Text style={dashboardStyles.nfcLabel}>Expires</Text>
                <Text style={dashboardStyles.nfcValue}>
                  {user.cardExpiry ? formatDate(user.cardExpiry) : "12/2025"}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={dashboardStyles.statsContainer}>
          <View style={dashboardStyles.statsRow}>
            <View style={[dashboardStyles.statCard, dashboardStyles.statCardBlue]}>
              <View style={dashboardStyles.statIconContainer}>
                <Ionicons name="log-in-outline" size={20} color="#0A3D91" />
              </View>
              <Text style={dashboardStyles.statValue}>{stats.totalAccess}</Text>
              <Text style={dashboardStyles.statLabel}>Total Access</Text>
            </View>
            
            <View style={[dashboardStyles.statCard, dashboardStyles.statCardGreen]}>
              <View style={dashboardStyles.statIconContainer}>
                <Ionicons name="checkmark-circle-outline" size={20} color="#059669" />
              </View>
              <Text style={dashboardStyles.statValue}>{stats.grantedAccess}</Text>
              <Text style={dashboardStyles.statLabel}>Granted</Text>
            </View>
          </View>
          
          <View style={dashboardStyles.statsRow}>
            <View style={[dashboardStyles.statCard, dashboardStyles.statCardRed]}>
              <View style={dashboardStyles.statIconContainer}>
                <Ionicons name="close-circle-outline" size={20} color="#DC2626" />
              </View>
              <Text style={dashboardStyles.statValue}>{stats.deniedAccess}</Text>
              <Text style={dashboardStyles.statLabel}>Denied</Text>
            </View>
            
            <View style={[dashboardStyles.statCard, dashboardStyles.statCardPurple]}>
              <View style={dashboardStyles.statIconContainer}>
                <Ionicons name="trending-up-outline" size={20} color="#7C3AED" />
              </View>
              <Text style={dashboardStyles.statValue}>{stats.successRate}</Text>
              <Text style={dashboardStyles.statLabel}>Success Rate</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions Grid */}
        <View style={dashboardStyles.quickActionsSection}>
          <View style={dashboardStyles.sectionHeader}>
            <Text style={dashboardStyles.sectionTitle}>Quick Actions</Text>
            <TouchableOpacity>
              <Text style={dashboardStyles.sectionLink}>View All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={dashboardStyles.actionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={dashboardStyles.actionCard}
                onPress={action.onPress}
                activeOpacity={0.7}
              >
                <View style={[dashboardStyles.actionIcon, { backgroundColor: action.bgColor }]}>
                  <Ionicons name={action.icon} size={28} color={action.color} />
                </View>
                <Text style={dashboardStyles.actionTitle}>{action.title}</Text>
                <Text style={dashboardStyles.actionSubtitle}>{action.subtitle}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={dashboardStyles.recentActivitySection}>
          <View style={dashboardStyles.sectionHeader}>
            <Text style={dashboardStyles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => navigation.navigate("AccessLog")}>
              <Text style={dashboardStyles.sectionLink}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentLogs.length > 0 ? (
            <View style={dashboardStyles.activityList}>
              {recentLogs.slice(0, 3).map((log, index) => (
                <View key={index} style={dashboardStyles.activityItem}>
                  <View style={[
                    dashboardStyles.activityIcon,
                    { backgroundColor: log.status === "granted" ? "#E3F2E9" : "#FEE2E2" }
                  ]}>
                    <Ionicons 
                      name={log.status === "granted" ? "checkmark" : "close"} 
                      size={16} 
                      color={log.status === "granted" ? "#059669" : "#DC2626"} 
                    />
                  </View>
                  
                  <View style={dashboardStyles.activityContent}>
                    <View style={dashboardStyles.activityHeader}>
                      <Text style={dashboardStyles.activityLocation}>
                        {log.location || "Unknown Location"}
                      </Text>
                      <View style={[
                        dashboardStyles.activityStatus,
                        { backgroundColor: log.status === "granted" ? "#E3F2E9" : "#FEE2E2" }
                      ]}>
                        <Text style={[
                          dashboardStyles.activityStatusText,
                          { color: log.status === "granted" ? "#059669" : "#DC2626" }
                        ]}>
                          {log.status?.toUpperCase() || "UNKNOWN"}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={dashboardStyles.activityMeta}>
                      <Ionicons name="time-outline" size={12} color="#9CA3AF" />
                      <Text style={dashboardStyles.activityTime}>
                        {formatDate(log.timestamp)}
                      </Text>
                      <Text style={dashboardStyles.activityType}>
                        • {log.accessType || "entry"}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={dashboardStyles.emptyState}>
              <Ionicons name="time-outline" size={48} color="#E5E7EB" />
              <Text style={dashboardStyles.emptyStateText}>No recent activity</Text>
            </View>
          )}
        </View>

        {/* Account Information */}
        <View style={dashboardStyles.infoSection}>
          <View style={dashboardStyles.sectionHeader}>
            <Text style={dashboardStyles.sectionTitle}>Account Information</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
              <Text style={dashboardStyles.sectionLink}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={dashboardStyles.infoCard}>
            <View style={dashboardStyles.infoRow}>
              <View style={dashboardStyles.infoLabelContainer}>
                <Ionicons name="mail-outline" size={16} color="#6B7280" />
                <Text style={dashboardStyles.infoLabel}>Email</Text>
              </View>
              <Text style={dashboardStyles.infoValue}>{user.email}</Text>
            </View>
            
            <View style={dashboardStyles.infoRow}>
              <View style={dashboardStyles.infoLabelContainer}>
                <Ionicons name="call-outline" size={16} color="#6B7280" />
                <Text style={dashboardStyles.infoLabel}>Phone</Text>
              </View>
              <Text style={dashboardStyles.infoValue}>{user.phone}</Text>
            </View>
            
            {user.studentId && (
              <View style={dashboardStyles.infoRow}>
                <View style={dashboardStyles.infoLabelContainer}>
                  <Ionicons name="school-outline" size={16} color="#6B7280" />
                  <Text style={dashboardStyles.infoLabel}>Student ID</Text>
                </View>
                <Text style={dashboardStyles.infoValue}>{user.studentId}</Text>
              </View>
            )}
            
            {user.course && (
              <View style={dashboardStyles.infoRow}>
                <View style={dashboardStyles.infoLabelContainer}>
                  <Ionicons name="book-outline" size={16} color="#6B7280" />
                  <Text style={dashboardStyles.infoLabel}>Course</Text>
                </View>
                <Text style={dashboardStyles.infoValue}>{user.course}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Need Help Section - WITH WORKING BUTTON */}
        <View style={dashboardStyles.helpSection}>
          <View style={dashboardStyles.helpContent}>
            <View style={dashboardStyles.helpIconContainer}>
              <Ionicons name="help-buoy-outline" size={24} color="#0A3D91" />
            </View>
            <View style={dashboardStyles.helpTextContainer}>
              <Text style={dashboardStyles.helpTitle}>Need Assistance?</Text>
              <Text style={dashboardStyles.helpSubtitle}>
                Contact support for help with your NFC card or access issues
              </Text>
            </View>
            <TouchableOpacity 
              style={dashboardStyles.helpButton}
              onPress={handleHelpPress}
              activeOpacity={0.7}
            >
              <Text style={dashboardStyles.helpButtonText}>Contact</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ASSISTANCE MODAL - Contact Options */}
      <Modal
        visible={showHelpModal}
        transparent={true}
        animationType="fade"
        onRequestClose={closeHelpModal}
      >
        <View style={dashboardStyles.modalOverlay}>
          <View style={dashboardStyles.modalContent}>
            <View style={dashboardStyles.modalHeader}>
              <Ionicons name="help-buoy" size={32} color="#0A3D91" />
              <Text style={dashboardStyles.modalTitle}>Contact Support</Text>
              <TouchableOpacity 
                style={dashboardStyles.modalCloseButton}
                onPress={closeHelpModal}
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={dashboardStyles.modalSubtitle}>
              How would you like to reach us?
            </Text>

            <View style={dashboardStyles.contactOptions}>
              {/* Email Option */}
              <TouchableOpacity 
                style={dashboardStyles.contactOption}
                onPress={handleEmailSupport}
                activeOpacity={0.7}
              >
                <View style={[dashboardStyles.contactIcon, { backgroundColor: "#E6F0FF" }]}>
                  <Ionicons name="mail" size={24} color="#0A3D91" />
                </View>
                <View style={dashboardStyles.contactInfo}>
                  <Text style={dashboardStyles.contactTitle}>Email Support</Text>
                  <Text style={dashboardStyles.contactSubtitle}>support@sapphireaviation.edu</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>

              {/* Phone Option */}
              <TouchableOpacity 
                style={dashboardStyles.contactOption}
                onPress={handleCallSupport}
                activeOpacity={0.7}
              >
                <View style={[dashboardStyles.contactIcon, { backgroundColor: "#E3F2E9" }]}>
                  <Ionicons name="call" size={24} color="#059669" />
                </View>
                <View style={dashboardStyles.contactInfo}>
                  <Text style={dashboardStyles.contactTitle}>Call Us</Text>
                  <Text style={dashboardStyles.contactSubtitle}>+1 (234) 567-890</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>

              {/* Live Chat Option */}
              <TouchableOpacity 
                style={dashboardStyles.contactOption}
                onPress={handleChatSupport}
                activeOpacity={0.7}
              >
                <View style={[dashboardStyles.contactIcon, { backgroundColor: "#FEF3C7" }]}>
                  <Ionicons name="chatbubbles" size={24} color="#D97706" />
                </View>
                <View style={dashboardStyles.contactInfo}>
                  <Text style={dashboardStyles.contactTitle}>Live Chat</Text>
                  <Text style={dashboardStyles.contactSubtitle}>Available 24/7</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={dashboardStyles.modalCancelButton}
              onPress={closeHelpModal}
            >
              <Text style={dashboardStyles.modalCancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}