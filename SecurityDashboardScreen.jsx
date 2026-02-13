import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ApiService from "../utils/ApiService";
import styles from "../styles/SecurityDashboardStyles";

export default function SecurityDashboardScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeUsers, setActiveUsers] = useState([]);
  const [recentAccess, setRecentAccess] = useState([]);
  const [alerts, setAlerts] = useState([]);
  
  // ============ VISITOR MONITORING STATES ============
  const [visitors, setVisitors] = useState([]);
  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // New visitor form
  const [newVisitor, setNewVisitor] = useState({
    name: "",
    id: "",
    purpose: "",
    host: "",
    validUntil: "",
    phone: "",
  });

  // Check-in/out
  const [checkInCode, setCheckInCode] = useState("");

  useEffect(() => {
    loadDashboardData();
    loadVisitors();
    loadNotifications();
    
    // Simulate real-time notifications every 30 seconds
    const interval = setInterval(() => {
      simulateNewNotification();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await ApiService.getCurrentUser();
      if (!currentUser || currentUser.role !== 'security') {
        navigation.replace("Login");
        return;
      }
      setUser(currentUser);

      // Load recent access logs for monitoring
      const logsData = await ApiService.getAccessLogs(1, 20);
      setRecentAccess(logsData.accessLogs || []);

      // Simulate active users
      const simulatedActiveUsers = [
        { id: 1, name: "John Student", location: "Main Gate", time: "2 mins ago" },
        { id: 2, name: "Jane Staff", location: "Library", time: "5 mins ago" },
        { id: 3, name: "Bob Security", location: "Admin Building", time: "10 mins ago" },
      ];
      setActiveUsers(simulatedActiveUsers);

      // Simulate security alerts
      const simulatedAlerts = [
        { id: 1, type: "unauthorized", message: "Unauthorized access attempt at Gate 3", time: "15 mins ago", severity: "high" },
        { id: 2, type: "restricted", message: "Access to restricted area: Server Room", time: "30 mins ago", severity: "medium" },
      ];
      setAlerts(simulatedAlerts);

    } catch (error) {
      console.error("Load dashboard error:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // ============ VISITOR MANAGEMENT FUNCTIONS ============
  const loadVisitors = () => {
    // Simulate visitor data
    const simulatedVisitors = [
      { 
        id: "VIS001", 
        name: "Mike Contractor", 
        purpose: "Maintenance",
        host: "Facilities Dept",
        checkIn: "09:30 AM",
        checkOut: null,
        status: "active",
        phone: "09123456789",
        validUntil: "Today 5:00 PM"
      },
      { 
        id: "VIS002", 
        name: "Sarah Vendor", 
        purpose: "Meeting",
        host: "HR Department",
        checkIn: "10:15 AM",
        checkOut: null,
        status: "active",
        phone: "09187654321",
        validUntil: "Today 3:00 PM"
      },
      { 
        id: "VIS003", 
        name: "Tom Guest", 
        purpose: "Tour",
        host: "Admin Office",
        checkIn: "08:00 AM",
        checkOut: "11:30 AM",
        status: "completed",
        phone: "09123456712",
        validUntil: "Completed"
      },
    ];
    setVisitors(simulatedVisitors);
  };

  const handleRegisterVisitor = () => {
    setNewVisitor({
      name: "",
      id: "",
      purpose: "",
      host: "",
      validUntil: "",
      phone: "",
    });
    setShowVisitorModal(true);
  };

  const submitVisitor = () => {
    // Validate form
    if (!newVisitor.name || !newVisitor.purpose || !newVisitor.host || !newVisitor.phone) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    // Create new visitor
    const visitor = {
      id: `VIS${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      name: newVisitor.name,
      purpose: newVisitor.purpose,
      host: newVisitor.host,
      phone: newVisitor.phone,
      checkIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      checkOut: null,
      status: "active",
      validUntil: newVisitor.validUntil || "Today 5:00 PM",
    };

    setVisitors([visitor, ...visitors]);
    setShowVisitorModal(false);
    
    // Send notification to host
    addNotification({
      title: "Visitor Arrived",
      message: `${visitor.name} has arrived to see ${visitor.host}`,
      type: "visitor",
      time: "Just now"
    });

    Alert.alert("Success", "Visitor registered successfully");
  };

  const handleCheckInVisitor = () => {
    Alert.prompt(
      "Visitor Check-in",
      "Enter visitor ID or phone number:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Check In",
          onPress: (code) => {
            const visitor = visitors.find(v => 
              v.id === code || v.phone === code
            );
            
            if (visitor && visitor.status === "active") {
              Alert.alert(
                "Visitor Found",
                `${visitor.name} - Purpose: ${visitor.purpose}\nHost: ${visitor.host}`,
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Check In",
                    onPress: () => {
                      const updatedVisitors = visitors.map(v => 
                        v.id === visitor.id 
                          ? { ...v, checkIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
                          : v
                      );
                      setVisitors(updatedVisitors);
                      
                      addNotification({
                        title: "Visitor Checked In",
                        message: `${visitor.name} has checked in`,
                        type: "success",
                        time: "Just now"
                      });
                      
                      Alert.alert("Success", "Visitor checked in successfully");
                    }
                  }
                ]
              );
            } else if (visitor && visitor.status === "completed") {
              Alert.alert("Error", "Visitor has already checked out");
            } else {
              Alert.alert("Not Found", "No visitor found with that ID/phone");
            }
          }
        }
      ]
    );
  };

  const handleCheckOutVisitor = () => {
    Alert.prompt(
      "Visitor Check-out",
      "Enter visitor ID or phone number:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Check Out",
          onPress: (code) => {
            const visitor = visitors.find(v => 
              v.id === code || v.phone === code
            );
            
            if (visitor && visitor.status === "active") {
              Alert.alert(
                "Confirm Check-out",
                `Check out ${visitor.name}?`,
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Check Out",
                    onPress: () => {
                      const updatedVisitors = visitors.map(v => 
                        v.id === visitor.id 
                          ? { 
                              ...v, 
                              checkOut: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                              status: "completed" 
                            }
                          : v
                      );
                      setVisitors(updatedVisitors);
                      
                      addNotification({
                        title: "Visitor Checked Out",
                        message: `${visitor.name} has checked out`,
                        type: "info",
                        time: "Just now"
                      });
                      
                      Alert.alert("Success", "Visitor checked out successfully");
                    }
                  }
                ]
              );
            } else if (visitor && visitor.status === "completed") {
              Alert.alert("Error", "Visitor has already checked out");
            } else {
              Alert.alert("Not Found", "No visitor found with that ID/phone");
            }
          }
        }
      ]
    );
  };

  const handleReportVisitor = (visitor) => {
    Alert.alert(
      "Report Visitor",
      "Why are you reporting this visitor?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Suspicious Behavior", onPress: () => reportVisitor(visitor, "Suspicious Behavior") },
        { text: "Overstayed Welcome", onPress: () => reportVisitor(visitor, "Overstayed Welcome") },
        { text: "Other", onPress: () => reportVisitor(visitor, "Other") },
      ]
    );
  };

  const reportVisitor = (visitor, reason) => {
    addNotification({
      title: "⚠️ Visitor Reported",
      message: `${visitor.name} reported: ${reason}`,
      type: "alert",
      severity: "high",
      time: "Just now"
    });
    
    Alert.alert("Report Submitted", "Security team has been notified");
  };

  // ============ NOTIFICATION FUNCTIONS ============
  const loadNotifications = () => {
    const simulatedNotifications = [
      { id: 1, title: "New Visitor", message: "Mike Contractor checked in", type: "visitor", time: "10 mins ago", read: false },
      { id: 2, title: "Alert", message: "Suspicious activity near Gate 2", type: "alert", time: "25 mins ago", read: true },
      { id: 3, title: "Access Log", message: "John Student accessed Lab 101", type: "info", time: "1 hour ago", read: false },
    ];
    setNotifications(simulatedNotifications);
    setUnreadCount(simulatedNotifications.filter(n => !n.read).length);
  };

  const addNotification = (notification) => {
    const newNotif = {
      id: Date.now(),
      ...notification,
      read: false
    };
    setNotifications([newNotif, ...notifications]);
    setUnreadCount(prev => prev + 1);
  };

  const simulateNewNotification = () => {
    const types = [
      { title: "Visitor Alert", message: "New visitor at Main Gate", type: "visitor" },
      { title: "⚠️ Security Alert", message: "Unauthorized access attempt", type: "alert" },
      { title: "Check-in", message: "Contractor checked in", type: "success" },
    ];
    const random = types[Math.floor(Math.random() * types.length)];
    
    addNotification({
      title: random.title,
      message: random.message,
      type: random.type,
      time: "Just now"
    });
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  // ============ ACTIVE VISITORS COUNT ============
  const activeVisitors = visitors.filter(v => v.status === "active").length;

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
    loadVisitors();
    loadNotifications();
  };

  if (isLoading && !user) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#DC2626" />
        <Text style={styles.loadingText}>Loading security dashboard...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Notification Bell */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Security Dashboard</Text>
            <Text style={styles.headerSubtitle}>Real-time Campus Monitoring</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.notificationBell}
              onPress={() => setShowNotificationModal(true)}
            >
              <Ionicons name="notifications-outline" size={24} color="#FFFFFF" />
              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
              <View style={styles.profileIcon}>
                <Text style={styles.profileIconText}>
                  {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.headerInfo}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Badge</Text>
            <Text style={styles.infoValue}>
              {user.badgeNumber || "SEC-0000"}
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={styles.statusValue}>
              On Duty
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Visitors</Text>
            <Text style={styles.visitorCount}>
              {activeVisitors}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={24} color="#DC2626" />
            <Text style={styles.statValue}>{activeUsers.length}</Text>
            <Text style={styles.statLabel}>Active Users</Text>
          </View>
          
          <View style={styles.statCard}>
            <Ionicons name="warning-outline" size={24} color="#F59E0B" />
            <Text style={styles.statValue}>{alerts.length}</Text>
            <Text style={styles.statLabel}>Active Alerts</Text>
          </View>
          
          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={24} color="#059669" />
            <Text style={styles.statValue}>{recentAccess.length}</Text>
            <Text style={styles.statLabel}>Recent Access</Text>
          </View>
          
          <View style={styles.statCard}>
            <Ionicons name="people-circle-outline" size={24} color="#0A3D91" />
            <Text style={styles.statValue}>{activeVisitors}</Text>
            <Text style={styles.statLabel}>Active Visitors</Text>
          </View>
        </View>

        {/* Visitor Monitoring Section */}
        <View style={styles.visitorSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Ionicons name="people-circle-outline" size={20} color="#0A3D91" />
              <Text style={styles.sectionTitle}>Visitor Management</Text>
            </View>
            <TouchableOpacity onPress={handleRegisterVisitor}>
              <Text style={styles.registerButton}>+ Register Visitor</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.visitorActions}>
            <TouchableOpacity 
              style={styles.visitorActionButton}
              onPress={handleCheckInVisitor}
            >
              <Ionicons name="log-in-outline" size={20} color="#059669" />
              <Text style={styles.visitorActionText}>Check In</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.visitorActionButton}
              onPress={handleCheckOutVisitor}
            >
              <Ionicons name="log-out-outline" size={20} color="#DC2626" />
              <Text style={styles.visitorActionText}>Check Out</Text>
            </TouchableOpacity>
          </View>

          {/* Active Visitors List */}
          {visitors.filter(v => v.status === "active").length > 0 ? (
            visitors.filter(v => v.status === "active").map((visitor) => (
              <View key={visitor.id} style={styles.visitorCard}>
                <View style={styles.visitorHeader}>
                  <View style={styles.visitorInfo}>
                    <Text style={styles.visitorName}>{visitor.name}</Text>
                    <Text style={styles.visitorPurpose}>{visitor.purpose}</Text>
                  </View>
                  <View style={styles.visitorBadge}>
                    <Text style={styles.visitorBadgeText}>Active</Text>
                  </View>
                </View>
                
                <View style={styles.visitorDetails}>
                  <View style={styles.visitorDetailRow}>
                    <Ionicons name="id-card-outline" size={14} color="#6B7280" />
                    <Text style={styles.visitorDetailText}>ID: {visitor.id}</Text>
                  </View>
                  <View style={styles.visitorDetailRow}>
                    <Ionicons name="person-outline" size={14} color="#6B7280" />
                    <Text style={styles.visitorDetailText}>Host: {visitor.host}</Text>
                  </View>
                  <View style={styles.visitorDetailRow}>
                    <Ionicons name="time-outline" size={14} color="#6B7280" />
                    <Text style={styles.visitorDetailText}>Check-in: {visitor.checkIn}</Text>
                  </View>
                  <View style={styles.visitorDetailRow}>
                    <Ionicons name="call-outline" size={14} color="#6B7280" />
                    <Text style={styles.visitorDetailText}>{visitor.phone}</Text>
                  </View>
                </View>

                <View style={styles.visitorFooter}>
                  <Text style={styles.validUntil}>Valid until: {visitor.validUntil}</Text>
                  <TouchableOpacity 
                    style={styles.reportButton}
                    onPress={() => handleReportVisitor(visitor)}
                  >
                    <Ionicons name="flag-outline" size={16} color="#DC2626" />
                    <Text style={styles.reportButtonText}>Report</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyVisitorCard}>
              <Ionicons name="people-circle-outline" size={40} color="#E5E7EB" />
              <Text style={styles.emptyText}>No active visitors</Text>
              <Text style={styles.emptySubtext}>Register a visitor to get started</Text>
            </View>
          )}
        </View>

        {/* Recent Visitors */}
        {visitors.filter(v => v.status === "completed").length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Visitors</Text>
              <TouchableOpacity>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>
            
            {visitors.filter(v => v.status === "completed").slice(0, 3).map((visitor) => (
              <View key={visitor.id} style={styles.recentVisitorItem}>
                <View style={styles.recentVisitorInfo}>
                  <Text style={styles.recentVisitorName}>{visitor.name}</Text>
                  <Text style={styles.recentVisitorTime}>
                    Check-out: {visitor.checkOut}
                  </Text>
                </View>
                <View style={styles.completedBadge}>
                  <Text style={styles.completedBadgeText}>Completed</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Active Users */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Campus Users</Text>
            <TouchableOpacity>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {activeUsers.length > 0 ? (
            activeUsers.map((activeUser) => (
              <View key={activeUser.id} style={styles.listItem}>
                <View style={styles.listItemIcon}>
                  <Ionicons name="person-circle-outline" size={24} color="#0A3D91" />
                </View>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{activeUser.name}</Text>
                  <Text style={styles.listItemSubtitle}>{activeUser.location} • {activeUser.time}</Text>
                </View>
                <View style={styles.statusIndicator}>
                  <View style={[styles.statusDot, { backgroundColor: "#10B981" }]} />
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No active users detected</Text>
          )}
        </View>

        {/* Security Alerts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Security Alerts</Text>
            <TouchableOpacity>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <View key={alert.id} style={[styles.alertCard, { 
                borderLeftColor: alert.severity === 'high' ? '#DC2626' : '#F59E0B' 
              }]}>
                <View style={styles.alertHeader}>
                  <Ionicons 
                    name={alert.severity === 'high' ? "warning" : "alert-circle"} 
                    size={20} 
                    color={alert.severity === 'high' ? '#DC2626' : '#F59E0B'} 
                  />
                  <Text style={styles.alertType}>
                    {alert.severity === 'high' ? 'HIGH ALERT' : 'MEDIUM ALERT'}
                  </Text>
                </View>
                <Text style={styles.alertMessage}>{alert.message}</Text>
                <Text style={styles.alertTime}>{alert.time}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No active alerts</Text>
          )}
        </View>

        {/* Recent Access Logs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Access Logs</Text>
            <TouchableOpacity onPress={() => navigation.navigate("AccessLog")}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {recentAccess.slice(0, 5).map((log, index) => (
            <View key={index} style={styles.listItem}>
              <View style={[styles.listItemIcon, { 
                backgroundColor: log.status === 'granted' ? '#D1FAE5' : '#FEE2E2' 
              }]}>
                <Ionicons 
                  name={log.status === 'granted' ? "checkmark-circle" : "close-circle"} 
                  size={20} 
                  color={log.status === 'granted' ? '#059669' : '#DC2626'} 
                />
              </View>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>{log.userName || 'Unknown User'}</Text>
                <Text style={styles.listItemSubtitle}>
                  {log.location} • {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate("AccessLog")}>
              <Ionicons name="time-outline" size={24} color="#0A3D91" />
              <Text style={styles.actionText}>Full Logs</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate("NFCScan")}>
              <Ionicons name="scan-outline" size={24} color="#059669" />
              <Text style={styles.actionText}>Scan Test</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="map-outline" size={24} color="#7C3AED" />
              <Text style={styles.actionText}>Campus Map</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={handleRegisterVisitor}>
              <Ionicons name="person-add-outline" size={24} color="#D97706" />
              <Text style={styles.actionText}>Add Visitor</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ============ REGISTER VISITOR MODAL ============ */}
      <Modal
        visible={showVisitorModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowVisitorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Register New Visitor</Text>
              <TouchableOpacity onPress={() => setShowVisitorModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter visitor's full name"
                  value={newVisitor.name}
                  onChangeText={(text) => setNewVisitor({...newVisitor, name: text})}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="09123456789"
                  keyboardType="phone-pad"
                  value={newVisitor.phone}
                  onChangeText={(text) => setNewVisitor({...newVisitor, phone: text})}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Purpose of Visit *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Meeting, Maintenance, Tour"
                  value={newVisitor.purpose}
                  onChangeText={(text) => setNewVisitor({...newVisitor, purpose: text})}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Host/Department *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Who are they meeting?"
                  value={newVisitor.host}
                  onChangeText={(text) => setNewVisitor({...newVisitor, host: text})}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Valid Until</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Today 5:00 PM"
                  value={newVisitor.validUntil}
                  onChangeText={(text) => setNewVisitor({...newVisitor, validUntil: text})}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowVisitorModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSubmitButton}
                onPress={submitVisitor}
              >
                <Text style={styles.modalSubmitText}>Register Visitor</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ============ NOTIFICATIONS MODAL ============ */}
      <Modal
        visible={showNotificationModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowNotificationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.notificationHeaderTitle}>
                <Ionicons name="notifications-outline" size={24} color="#0A3D91" />
                <Text style={styles.modalTitle}>Notifications</Text>
              </View>
              <View style={styles.notificationHeaderActions}>
                {unreadCount > 0 && (
                  <TouchableOpacity onPress={markAllAsRead} style={styles.markAllButton}>
                    <Text style={styles.markAllText}>Mark all read</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => setShowNotificationModal(false)}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView style={styles.modalBody}>
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <TouchableOpacity
                    key={notification.id}
                    style={[
                      styles.notificationItem,
                      !notification.read && styles.notificationUnread
                    ]}
                    onPress={() => markAsRead(notification.id)}
                  >
                    <View style={[
                      styles.notificationIcon,
                      { 
                        backgroundColor: 
                          notification.type === 'alert' ? '#FEE2E2' :
                          notification.type === 'visitor' ? '#DBEAFE' :
                          '#D1FAE5'
                      }
                    ]}>
                      <Ionicons 
                        name={
                          notification.type === 'alert' ? "warning" :
                          notification.type === 'visitor' ? "person-add" :
                          "checkmark-circle"
                        }
                        size={20}
                        color={
                          notification.type === 'alert' ? "#DC2626" :
                          notification.type === 'visitor' ? "#0A3D91" :
                          "#059669"
                        }
                      />
                    </View>
                    <View style={styles.notificationContent}>
                      <View style={styles.notificationHeader}>
                        <Text style={styles.notificationTitle}>
                          {notification.title}
                        </Text>
                        {!notification.read && (
                          <View style={styles.unreadDot} />
                        )}
                      </View>
                      <Text style={styles.notificationMessage}>
                        {notification.message}
                      </Text>
                      <Text style={styles.notificationTime}>
                        {notification.time}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyNotifications}>
                  <Ionicons name="notifications-off-outline" size={48} color="#E5E7EB" />
                  <Text style={styles.emptyText}>No notifications</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}