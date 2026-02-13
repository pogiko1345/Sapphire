import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  Modal,
  SafeAreaView,
  StatusBar,
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from "@expo/vector-icons";
import ApiService from "../utils/ApiService";
import profileStyles from "../styles/ProfileStyles";

export default function ProfileScreen({ navigation }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [originalProfile, setOriginalProfile] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const user = await ApiService.getCurrentUser();
      if (!user) {
        navigation.replace("Login");
        return;
      }

      const response = await ApiService.getProfile();
      if (response.user) {
        setProfile(response.user);
        setOriginalProfile({ ...response.user });
      }
    } catch (error) {
      console.error("Load profile error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    setIsLoading(true);
    try {
      const updates = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        course: profile.course || "",
        yearLevel: profile.yearLevel || "",
        emergencyContact: profile.emergencyContact || "",
      };

      const response = await ApiService.updateProfile(updates);
      setProfile(response.user);
      setOriginalProfile({ ...response.user });
      setIsEditing(false);
    } catch (error) {
      console.error("Update profile error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    console.log("Logout button pressed");
    setShowLogoutModal(true);
  };
  
  const cancelLogout = () => {
    console.log("Logout cancelled");
    setShowLogoutModal(false);
  };

  const performLogout = async () => {
    console.log("Logout confirmed");
    setShowLogoutModal(false);
    try {
      await AsyncStorage.multiRemove(["currentUser", "userToken", "authToken"]);
      if (ApiService.clearAuth) await ApiService.clearAuth();
      if (Platform.OS === 'web') {
        localStorage.clear();
        sessionStorage.clear();
      }
      navigation.replace("Login");
    } catch (error) {
      console.error("Logout error:", error);
      navigation.replace("Login");
    }
  };

  const handleCancel = () => {
    if (originalProfile) setProfile({ ...originalProfile });
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const getRoleBadgeColor = () => {
    switch(profile?.role) {
      case 'admin': return '#7C3AED';
      case 'security': return '#DC2626';
      case 'staff': return '#059669';
      default: return '#0A3D91';
    }
  };

  const getInitials = () => {
    if (!profile) return '';
    return `${profile.firstName?.charAt(0) || ''}${profile.lastName?.charAt(0) || ''}`;
  };

  if (isLoading && !profile) {
    return (
      <View style={profileStyles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
        <ActivityIndicator size="large" color="#0A3D91" />
        <Text style={profileStyles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!profile) return null;

  const roleBadgeColor = getRoleBadgeColor();

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
      
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={profileStyles.scrollContainer}
        >
          {/* Header */}
          <View style={profileStyles.header}>
            <TouchableOpacity
              style={profileStyles.backButton}
              onPress={() => navigation.goBack()}
              disabled={isLoading}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={profileStyles.headerTitle}>Profile</Text>
            
            <TouchableOpacity
              style={profileStyles.headerRight}
              onPress={() => setIsEditing(!isEditing)}
              disabled={isLoading}
            >
              <Ionicons 
                name={isEditing ? "close" : "create-outline"} 
                size={22} 
                color="#FFFFFF" 
              />
            </TouchableOpacity>
          </View>

          {/* Profile Card */}
          <View style={profileStyles.profileCard}>
            {/* Avatar Section */}
            <View style={profileStyles.avatarSection}>
              <View style={profileStyles.avatarContainer}>
                <View style={[profileStyles.avatar, { backgroundColor: roleBadgeColor }]}>
                  <Text style={profileStyles.avatarText}>{getInitials()}</Text>
                </View>
                {!isEditing && (
                  <TouchableOpacity 
                    style={profileStyles.editAvatarButton}
                    onPress={() => setIsEditing(true)}
                  >
                    <Ionicons name="camera" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                )}
              </View>
              
              <View style={profileStyles.nameContainer}>
                <Text style={profileStyles.fullName}>
                  {profile.firstName} {profile.lastName}
                </Text>
                <View style={profileStyles.roleContainer}>
                  <View style={[profileStyles.roleBadge, { backgroundColor: `${roleBadgeColor}15` }]}>
                    <Text style={[profileStyles.roleText, { color: roleBadgeColor }]}>
                      {profile.role?.charAt(0).toUpperCase() + profile.role?.slice(1)}
                    </Text>
                  </View>
                  <Text style={profileStyles.userId}>
                    ID: {profile.studentId || profile.staffId || profile.badgeNumber || 'N/A'}
                  </Text>
                </View>
              </View>
            </View>

            {/* NFC Card Section */}
            <View style={profileStyles.nfcCard}>
              <View style={profileStyles.nfcHeader}>
                <Ionicons name="card" size={20} color="#0A3D91" />
                <Text style={profileStyles.nfcTitle}>NFC Access Card</Text>
              </View>
              <Text style={profileStyles.nfcId}>
                {profile.nfcCardId || "SAFEPASS-XXXX-XXXX"}
              </Text>
              <View style={profileStyles.nfcFooter}>
                <View style={profileStyles.nfcStatus}>
                  <View style={profileStyles.nfcDot} />
                  <Text style={profileStyles.nfcStatusText}>Active</Text>
                </View>
                <Text style={profileStyles.nfcExpiry}>
                  Expires: 12/2025
                </Text>
              </View>
            </View>
          </View>

          {/* Information Sections */}
          <View style={profileStyles.sectionsContainer}>
            {/* Personal Information */}
            <View style={profileStyles.section}>
              <View style={profileStyles.sectionHeader}>
                <View style={profileStyles.sectionTitleContainer}>
                  <Ionicons name="person-outline" size={20} color="#0A3D91" />
                  <Text style={profileStyles.sectionTitle}>Personal Information</Text>
                </View>
                {!isEditing && (
                  <TouchableOpacity onPress={() => setIsEditing(true)}>
                    <Text style={profileStyles.editText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={profileStyles.infoGrid}>
                <View style={profileStyles.infoRow}>
                  <View style={profileStyles.infoLabelContainer}>
                    <Ionicons name="mail-outline" size={16} color="#6B7280" />
                    <Text style={profileStyles.infoLabel}>Email</Text>
                  </View>
                  <Text style={profileStyles.infoValue}>{profile.email}</Text>
                </View>

                <View style={profileStyles.infoRow}>
                  <View style={profileStyles.infoLabelContainer}>
                    <Ionicons name="call-outline" size={16} color="#6B7280" />
                    <Text style={profileStyles.infoLabel}>Phone</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={profileStyles.infoInput}
                      value={profile.phone || ""}
                      onChangeText={(text) => handleInputChange("phone", text)}
                      keyboardType="phone-pad"
                      placeholder="Enter phone number"
                    />
                  ) : (
                    <Text style={profileStyles.infoValue}>{profile.phone || 'Not set'}</Text>
                  )}
                </View>

                <View style={profileStyles.infoRow}>
                  <View style={profileStyles.infoLabelContainer}>
                    <Ionicons name="alert-circle-outline" size={16} color="#6B7280" />
                    <Text style={profileStyles.infoLabel}>Emergency Contact</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={profileStyles.infoInput}
                      value={profile.emergencyContact || ""}
                      onChangeText={(text) => handleInputChange("emergencyContact", text)}
                      placeholder="Name - Phone"
                    />
                  ) : (
                    <Text style={profileStyles.infoValue}>{profile.emergencyContact || 'Not set'}</Text>
                  )}
                </View>
              </View>
            </View>

            {/* Academic/Professional Information */}
            {(profile.role === "student" || profile.role === "staff") && (
              <View style={profileStyles.section}>
                <View style={profileStyles.sectionHeader}>
                  <View style={profileStyles.sectionTitleContainer}>
                    <Ionicons 
                      name={profile.role === "student" ? "school-outline" : "briefcase-outline"} 
                      size={20} 
                      color="#0A3D91" 
                    />
                    <Text style={profileStyles.sectionTitle}>
                      {profile.role === "student" ? "Academic Information" : "Professional Information"}
                    </Text>
                  </View>
                </View>

                <View style={profileStyles.infoGrid}>
                  {profile.role === "student" && (
                    <>
                      <View style={profileStyles.infoRow}>
                        <View style={profileStyles.infoLabelContainer}>
                          <Ionicons name="book-outline" size={16} color="#6B7280" />
                          <Text style={profileStyles.infoLabel}>Student ID</Text>
                        </View>
                        <Text style={profileStyles.infoValue}>{profile.studentId}</Text>
                      </View>

                      <View style={profileStyles.infoRow}>
                        <View style={profileStyles.infoLabelContainer}>
                          <Ionicons name="library-outline" size={16} color="#6B7280" />
                          <Text style={profileStyles.infoLabel}>Course</Text>
                        </View>
                        {isEditing ? (
                          <TextInput
                            style={profileStyles.infoInput}
                            value={profile.course || ""}
                            onChangeText={(text) => handleInputChange("course", text)}
                            placeholder="Enter course"
                          />
                        ) : (
                          <Text style={profileStyles.infoValue}>{profile.course || 'Not set'}</Text>
                        )}
                      </View>

                      <View style={profileStyles.infoRow}>
                        <View style={profileStyles.infoLabelContainer}>
                          <Ionicons name="bar-chart-outline" size={16} color="#6B7280" />
                          <Text style={profileStyles.infoLabel}>Year Level</Text>
                        </View>
                        {isEditing ? (
                          <TextInput
                            style={profileStyles.infoInput}
                            value={profile.yearLevel || ""}
                            onChangeText={(text) => handleInputChange("yearLevel", text)}
                            placeholder="Enter year level"
                          />
                        ) : (
                          <Text style={profileStyles.infoValue}>{profile.yearLevel || 'Not set'}</Text>
                        )}
                      </View>
                    </>
                  )}

                  {profile.role === "staff" && (
                    <>
                      <View style={profileStyles.infoRow}>
                        <View style={profileStyles.infoLabelContainer}>
                          <Ionicons name="id-card-outline" size={16} color="#6B7280" />
                          <Text style={profileStyles.infoLabel}>Staff ID</Text>
                        </View>
                        <Text style={profileStyles.infoValue}>{profile.staffId}</Text>
                      </View>

                      <View style={profileStyles.infoRow}>
                        <View style={profileStyles.infoLabelContainer}>
                          <Ionicons name="business-outline" size={16} color="#6B7280" />
                          <Text style={profileStyles.infoLabel}>Department</Text>
                        </View>
                        <Text style={profileStyles.infoValue}>{profile.department || 'Not set'}</Text>
                      </View>

                      <View style={profileStyles.infoRow}>
                        <View style={profileStyles.infoLabelContainer}>
                          <Ionicons name="trophy-outline" size={16} color="#6B7280" />
                          <Text style={profileStyles.infoLabel}>Position</Text>
                        </View>
                        <Text style={profileStyles.infoValue}>{profile.position || 'Not set'}</Text>
                      </View>
                    </>
                  )}
                </View>
              </View>
            )}

            {/* Security Information */}
            {profile.role === "security" && (
              <View style={profileStyles.section}>
                <View style={profileStyles.sectionHeader}>
                  <View style={profileStyles.sectionTitleContainer}>
                    <Ionicons name="shield-outline" size={20} color="#DC2626" />
                    <Text style={profileStyles.sectionTitle}>Security Details</Text>
                  </View>
                </View>

                <View style={profileStyles.infoGrid}>
                  <View style={profileStyles.infoRow}>
                    <View style={profileStyles.infoLabelContainer}>
                      <Ionicons name="badge-outline" size={16} color="#6B7280" />
                      <Text style={profileStyles.infoLabel}>Badge Number</Text>
                    </View>
                    <Text style={profileStyles.infoValue}>{profile.badgeNumber || 'N/A'}</Text>
                  </View>

                  <View style={profileStyles.infoRow}>
                    <View style={profileStyles.infoLabelContainer}>
                      <Ionicons name="time-outline" size={16} color="#6B7280" />
                      <Text style={profileStyles.infoLabel}>Shift</Text>
                    </View>
                    <Text style={profileStyles.infoValue}>{profile.shift || 'Not assigned'}</Text>
                  </View>

                  <View style={profileStyles.infoRow}>
                    <View style={profileStyles.infoLabelContainer}>
                      <Ionicons name="people-outline" size={16} color="#6B7280" />
                      <Text style={profileStyles.infoLabel}>Supervisor</Text>
                    </View>
                    <Text style={profileStyles.infoValue}>{profile.supervisor || 'Not assigned'}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Account Information */}
            <View style={profileStyles.section}>
              <View style={profileStyles.sectionHeader}>
                <View style={profileStyles.sectionTitleContainer}>
                  <Ionicons name="settings-outline" size={20} color="#6B7280" />
                  <Text style={profileStyles.sectionTitle}>Account Settings</Text>
                </View>
              </View>

              <View style={profileStyles.infoGrid}>
                <View style={profileStyles.infoRow}>
                  <View style={profileStyles.infoLabelContainer}>
                    <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                    <Text style={profileStyles.infoLabel}>Member Since</Text>
                  </View>
                  <Text style={profileStyles.infoValue}>
                    {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
                  </Text>
                </View>

                <View style={profileStyles.infoRow}>
                  <View style={profileStyles.infoLabelContainer}>
                    <Ionicons name="shield-checkmark-outline" size={16} color="#6B7280" />
                    <Text style={profileStyles.infoLabel}>Account Status</Text>
                  </View>
                  <View style={profileStyles.statusBadge}>
                    <View style={profileStyles.statusDot} />
                    <Text style={profileStyles.statusText}>Active</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={profileStyles.actionsContainer}>
            {isEditing ? (
              <>
                <TouchableOpacity
                  style={profileStyles.saveButton}
                  onPress={handleSave}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                      <Text style={profileStyles.saveButtonText}>Save Changes</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={profileStyles.cancelButton}
                  onPress={handleCancel}
                  disabled={isLoading}
                >
                  <Text style={profileStyles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={profileStyles.logoutButton}
                onPress={handleLogout}
                disabled={isLoading}
              >
                <Ionicons name="log-out-outline" size={20} color="#DC2626" />
                <Text style={profileStyles.logoutButtonText}>Sign Out</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* LOGOUT MODAL - MOVED OUTSIDE ScrollView and SafeAreaView */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelLogout}
      >
        <View style={profileStyles.modalOverlay}>
          <View style={profileStyles.modalContent}>
            <View style={profileStyles.modalIconContainer}>
              <Ionicons name="log-out-outline" size={40} color="#DC2626" />
            </View>
            <Text style={profileStyles.modalTitle}>Sign Out</Text>
            <Text style={profileStyles.modalMessage}>
              Are you sure you want to sign out of your account?
            </Text>
            <View style={profileStyles.modalButtonRow}>
              <TouchableOpacity
                style={profileStyles.modalCancelButton}
                onPress={cancelLogout}
                activeOpacity={0.7}
              >
                <Text style={profileStyles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={profileStyles.modalConfirmButton}
                onPress={performLogout}
                activeOpacity={0.7}
              >
                <Text style={profileStyles.modalConfirmText}>Yes, Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}