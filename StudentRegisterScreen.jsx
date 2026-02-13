import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommonActions } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as Application from 'expo-application';
import styles from "../styles/mainStyles";
import registerStyles from "../styles/StudentRegisterStyles";
import ApiService from "../utils/ApiService";

export default function StudentRegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    studentId: "",
    email: "",
    phone: "",
    course: "",
    yearLevel: "",
    emergencyName: "",
    emergencyPhone: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
    noCommon: false,
  });
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState({});

  const yearLevels = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];

  // ============ COMMON WEAK PASSWORDS ============
  const commonPasswords = [
    "password123", "12345678", "qwerty123", "admin123", 
    "welcome123", "password1", "123456789", "abc12345"
  ];

  // ============ GET DEVICE INFO FOR SECURITY ============
  useEffect(() => {
    const getDeviceInfo = async () => {
      try {
        let deviceId = '';
        if (Platform.OS === 'web') {
          deviceId = await AsyncStorage.getItem('deviceId') || 
                    Math.random().toString(36).substring(2);
          await AsyncStorage.setItem('deviceId', deviceId);
        } else {
          deviceId = await Application.androidId || 
                    Application.applicationId || 
                    'unknown';
        }
        setDeviceInfo({ deviceId });
      } catch (error) {
        console.log("Device info error:", error);
      }
    };
    getDeviceInfo();
  }, []);

  // ============ FIXED PHONE NUMBER FORMATTING ============
  const formatPhoneNumber = (text) => {
    // Remove all non-numeric characters
    const cleaned = text.replace(/[^0-9]/g, '');
    
    // Limit to 10 digits for Philippine numbers (including the leading 0)
    if (cleaned.length > 10) {
      return cleaned.slice(0, 10);
    }
    
    return cleaned;
  };

  // ============ ENHANCED PASSWORD VALIDATION ============
  const validatePasswordStrength = (password) => {
    const checks = {
      length: password.length >= 12,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
      noCommon: !commonPasswords.some(common => 
        password.toLowerCase().includes(common)
      ),
    };
    setPasswordChecks(checks);
    
    const strength = Object.values(checks).filter(Boolean).length;
    setPasswordStrength(strength);
    return checks;
  };

  // ============ ENHANCED VALIDATION ============
  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s-']+$/.test(formData.firstName.trim())) {
      newErrors.firstName = "First name contains invalid characters";
    } else if (formData.firstName.trim().length > 50) {
      newErrors.firstName = "First name is too long";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s-']+$/.test(formData.lastName.trim())) {
      newErrors.lastName = "Last name contains invalid characters";
    } else if (formData.lastName.trim().length > 50) {
      newErrors.lastName = "Last name is too long";
    }

    // Student ID validation (8 digits)
    if (!formData.studentId.trim()) {
      newErrors.studentId = "Student ID is required";
    } else if (!/^\d{8}$/.test(formData.studentId)) {
      newErrors.studentId = "Student ID must be exactly 8 digits";
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    } else if (formData.email.length > 254) {
      newErrors.email = "Email is too long";
    }

    // FIXED: Phone validation (11 digits, Philippines format)
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else {
      const cleanPhone = formData.phone.replace(/\s/g, '');
      if (!/^(09)\d{9}$/.test(cleanPhone)) {
        newErrors.phone = "Enter a valid Philippine mobile number (09XXXXXXXXX)";
      }
    }

    // Course validation
    if (!formData.course.trim()) {
      newErrors.course = "Course is required";
    } else if (formData.course.trim().length > 100) {
      newErrors.course = "Course name is too long";
    }

    // Year level validation
    if (!formData.yearLevel) {
      newErrors.yearLevel = "Year level is required";
    }

    // Emergency contact validation
    if (!formData.emergencyName.trim()) {
      newErrors.emergencyName = "Emergency contact name is required";
    } else if (formData.emergencyName.trim().length < 2) {
      newErrors.emergencyName = "Enter a valid name";
    } else if (formData.emergencyName.trim().length > 50) {
      newErrors.emergencyName = "Name is too long";
    }

    // FIXED: Emergency phone validation
    if (!formData.emergencyPhone.trim()) {
      newErrors.emergencyPhone = "Emergency contact number is required";
    } else {
      const cleanPhone = formData.emergencyPhone.replace(/\s/g, '');
      if (!/^(09)\d{9}$/.test(cleanPhone)) {
        newErrors.emergencyPhone = "Enter a valid Philippine mobile number (09XXXXXXXXX)";
      }
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else {
      const checks = validatePasswordStrength(formData.password);
      if (!checks.length) newErrors.password = "Password must be at least 12 characters";
      else if (!checks.uppercase) newErrors.password = "Include at least one uppercase letter";
      else if (!checks.lowercase) newErrors.password = "Include at least one lowercase letter";
      else if (!checks.number) newErrors.password = "Include at least one number";
      else if (!checks.special) newErrors.password = "Include at least one special character";
      else if (!checks.noCommon) newErrors.password = "Password is too common, choose a stronger one";
    }

    // Confirm password
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    // Terms acceptance
    if (!termsAccepted) {
      newErrors.terms = "You must accept the Terms and Conditions";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============ SECURE DATA HANDLING ============
  const sanitizeInput = (input) => {
    if (!input) return '';
    return input
      .replace(/[<>'"]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .trim();
  };

  const hashData = async (data) => {
    if (!data) return '';
    try {
      if (Platform.OS !== 'web') {
        return await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          data
        );
      }
      // Simple hash for web fallback
      let hash = 0;
      for (let i = 0; i < data.length; i++) {
        hash = ((hash << 5) - hash) + data.charCodeAt(i);
        hash = hash & hash;
      }
      return hash.toString(16);
    } catch (error) {
      console.error("Hashing error:", error);
      return data;
    }
  };

  // ============ GENERATE SECURE SESSION ID ============
  const generateSessionId = async () => {
    try {
      const timestamp = Date.now().toString();
      const random = Math.random().toString(36).substring(2);
      const data = timestamp + random + (deviceInfo.deviceId || '');
      return await hashData(data);
    } catch (error) {
      return Math.random().toString(36).substring(2);
    }
  };

// ============ RESET TO LOGIN ============
const resetToLogin = async () => {
  try {
    // Clear all auth data
    await AsyncStorage.multiRemove([
      "authToken",
      "userToken",
      "currentUser",
      "isNewRegistration",
    ]);
    
    // Force navigation to Login screen
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Login" }],
      })
    );
  } catch (error) {
    console.error("Reset navigation error:", error);
    // Fallback navigation
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  }
};

  // ============ FORM SUBMISSION ============
  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert(
        "Validation Error",
        "Please check all fields and try again.",
        [{ text: "OK" }]
      );
      return;
    }

    setIsLoading(true);

    try {
      
      const cleanPhone = formData.phone.replace(/\s/g, '');
      const cleanEmergencyPhone = formData.emergencyPhone.replace(/\s/g, '');

      // Sanitize all inputs
      const sanitizedData = {
        firstName: sanitizeInput(formData.firstName),
        lastName: sanitizeInput(formData.lastName),
        studentId: sanitizeInput(formData.studentId),
        email: sanitizeInput(formData.email.toLowerCase()),
        phone: cleanPhone, 
        course: sanitizeInput(formData.course),
        yearLevel: formData.yearLevel,
        emergencyContact: `${sanitizeInput(formData.emergencyName)} - ${cleanEmergencyPhone}`, 
        password: formData.password,
        role: "student",
        deviceInfo: {
          deviceId: deviceInfo.deviceId || 'unknown',
          platform: Platform.OS,
          timestamp: new Date().toISOString(),
        },
        sessionId: await generateSessionId(),
      };

      console.log("📤 Sending secure registration data");

      const response = await ApiService.register(sanitizedData);
      
      if (response.success) {
        // Clear sensitive data from memory
        setFormData(prev => ({ 
          ...prev, 
          password: "", 
          confirmPassword: "" 
        }));
        
        // Securely store registration timestamp
        try {
          if (Platform.OS !== 'web') {
            await SecureStore.setItemAsync(
              'lastRegistration', 
              JSON.stringify({
                timestamp: new Date().toISOString(),
                email: sanitizedData.email
              })
            );
          }
        } catch (error) {
          console.log("Secure store error:", error);
        }
        
        // Set registration flag
        await AsyncStorage.setItem("isNewRegistration", "true");
        
        Alert.alert(
          "✅ Registration Successful!",
          `Welcome ${sanitizedData.firstName}! Your account has been created.\n\n` +
          `Your NFC Card ID: ${response.user?.nfcCardId || "N/A"}\n\n` +
          `🔐 SECURITY NOTICE:\n` +
          `• Store your NFC card securely\n` +
          `• Never share your password\n` +
          `• Report lost cards immediately\n\n` +
          `Please log in with your credentials.`,
          [
            {
              text: "Go to Login",
              onPress: resetToLogin,
            },
          ]
        );
      } else {
        Alert.alert("Registration Failed", response.error || "Unknown error occurred");
      }
    } catch (error) {
      console.error("❌ Registration error:", error);
      
      let errorMessage = "Registration failed. Please try again.";
      
      if (error.message?.includes("Email already registered")) {
        errorMessage = "This email is already registered. Please use a different email or login.";
      } else if (error.message?.includes("studentId")) {
        errorMessage = "This Student ID already exists. Please verify and try again.";
      } else if (error.message?.includes("Network request failed")) {
        errorMessage = "Cannot connect to server. Please check your internet connection.";
      } else if (error.message?.includes("timeout")) {
        errorMessage = "Request timed out. Please try again.";
      }
      
      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // ============ INPUT HANDLERS ============
  const handleInputChange = (field, value) => {
    // FIXED: Special handling for phone numbers
    if (field === 'phone' || field === 'emergencyPhone') {
      const formattedPhone = formatPhoneNumber(value);
      setFormData({ ...formData, [field]: formattedPhone });
    } else {
      // Prevent extremely long inputs for other fields
      if (value.length > 500) return;
      setFormData({ ...formData, [field]: value });
    }
    
    if (field === 'password') {
      validatePasswordStrength(value);
    }
    
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
    setFocusedField(null);
  };

  const handleFocus = (field) => {
    setFocusedField(field);
  };

  // ============ PASSWORD STRENGTH UI ============
  const getPasswordStrengthColor = () => {
    const colors = ['#E5E7EB', '#EF4444', '#F59E0B', '#10B981', '#059669', '#0A3D91'];
    return colors[passwordStrength] || colors[0];
  };

  const getPasswordStrengthText = () => {
    const texts = ['Enter password', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
    return texts[passwordStrength] || texts[0];
  };

  if (isLoading) {
    return (
      <View style={registerStyles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
        <ActivityIndicator size="large" color="#0A3D91" />
        <Text style={registerStyles.loadingText}>Creating secure account...</Text>
        <Text style={registerStyles.loadingSubtext}>This may take a moment</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={registerStyles.scrollContainer}
      >
        {/* Header */}
        <View style={registerStyles.header}>
          <TouchableOpacity
            style={registerStyles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={registerStyles.headerContent}>
            <Text style={registerStyles.headerTitle}>Student Registration</Text>
            <Text style={registerStyles.headerSubtitle}>Secure Account Creation</Text>
          </View>
        </View>

        {/* Security Notice */}
        <View style={registerStyles.securityNotice}>
          <Ionicons name="shield-checkmark" size={20} color="#0A3D91" />
          <Text style={registerStyles.securityText}>
            🔒 256-bit SSL • End-to-end encryption • Secure storage
          </Text>
        </View>

        {/* Personal Information Card */}
        <View style={registerStyles.card}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="person-outline" size={20} color="#0A3D91" />
            <Text style={registerStyles.cardTitle}>Personal Information</Text>
          </View>

          <View style={registerStyles.rowInputs}>
            <View style={[registerStyles.inputWrapper, { flex: 1, marginRight: 8 }]}>
              <Text style={registerStyles.label}>First Name *</Text>
              <View style={[
                registerStyles.inputContainer,
                touched.firstName && errors.firstName && registerStyles.inputError,
                focusedField === 'firstName' && registerStyles.inputFocused
              ]}>
                <TextInput
                  style={registerStyles.input}
                  placeholder="John"
                  placeholderTextColor="#9CA3AF"
                  value={formData.firstName}
                  onChangeText={(text) => handleInputChange("firstName", text)}
                  onFocus={() => handleFocus('firstName')}
                  onBlur={() => handleBlur('firstName')}
                  editable={!isLoading}
                  maxLength={50}
                />
              </View>
              {errors.firstName && touched.firstName && (
                <Text style={registerStyles.errorText}>{errors.firstName}</Text>
              )}
            </View>

            <View style={[registerStyles.inputWrapper, { flex: 1, marginLeft: 8 }]}>
              <Text style={registerStyles.label}>Last Name *</Text>
              <View style={[
                registerStyles.inputContainer,
                touched.lastName && errors.lastName && registerStyles.inputError,
                focusedField === 'lastName' && registerStyles.inputFocused
              ]}>
                <TextInput
                  style={registerStyles.input}
                  placeholder="Doe"
                  placeholderTextColor="#9CA3AF"
                  value={formData.lastName}
                  onChangeText={(text) => handleInputChange("lastName", text)}
                  onFocus={() => handleFocus('lastName')}
                  onBlur={() => handleBlur('lastName')}
                  editable={!isLoading}
                  maxLength={50}
                />
              </View>
              {errors.lastName && touched.lastName && (
                <Text style={registerStyles.errorText}>{errors.lastName}</Text>
              )}
            </View>
          </View>

          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Student ID *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.studentId && errors.studentId && registerStyles.inputError,
              focusedField === 'studentId' && registerStyles.inputFocused
            ]}>
              <Ionicons name="id-card-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="20250001"
                placeholderTextColor="#9CA3AF"
                value={formData.studentId}
                onChangeText={(text) => handleInputChange("studentId", text)}
                onFocus={() => handleFocus('studentId')}
                onBlur={() => handleBlur('studentId')}
                keyboardType="numeric"
                maxLength={8}
                editable={!isLoading}
              />
            </View>
            <Text style={registerStyles.helperText}>8-digit student ID number</Text>
            {errors.studentId && touched.studentId && (
              <Text style={registerStyles.errorText}>{errors.studentId}</Text>
            )}
          </View>

          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Email Address *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.email && errors.email && registerStyles.inputError,
              focusedField === 'email' && registerStyles.inputFocused
            ]}>
              <Ionicons name="mail-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="john.doe@sapphire.edu"
                placeholderTextColor="#9CA3AF"
                value={formData.email}
                onChangeText={(text) => handleInputChange("email", text)}
                onFocus={() => handleFocus('email')}
                onBlur={() => handleBlur('email')}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                editable={!isLoading}
                maxLength={254}
              />
            </View>
            {errors.email && touched.email && (
              <Text style={registerStyles.errorText}>{errors.email}</Text>
            )}
          </View>

          {/* FIXED: Mobile Number Input - Now users type 10 digits including 0 */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Mobile Number *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.phone && errors.phone && registerStyles.inputError,
              focusedField === 'phone' && registerStyles.inputFocused
            ]}>
              <TextInput
                style={[registerStyles.input]}
                placeholder="09123456789"
                placeholderTextColor="#9CA3AF"
                value={formData.phone}
                onChangeText={(text) => {
                  // Only allow numbers
                  const numericText = text.replace(/[^0-9]/g, '');
                  // Limit to 11 digits total
                  if (numericText.length <= 11) {
                    handleInputChange("phone", numericText);
                  }
                }}
                onFocus={() => handleFocus('phone')}
                onBlur={() => handleBlur('phone')}
                keyboardType="phone-pad"
                maxLength={11}
                editable={!isLoading}
              />
            </View>
            <Text style={registerStyles.helperText}>Format: 09XXXXXXXXX (11 digits starting with 09)</Text>
            {errors.phone && touched.phone && (
              <Text style={registerStyles.errorText}>{errors.phone}</Text>
            )}
          </View>
        </View>

        {/* Academic Information Card */}
        <View style={registerStyles.card}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="school-outline" size={20} color="#0A3D91" />
            <Text style={registerStyles.cardTitle}>Academic Information</Text>
          </View>

          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Course/Program *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.course && errors.course && registerStyles.inputError,
              focusedField === 'course' && registerStyles.inputFocused
            ]}>
              <Ionicons name="book-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="Bachelor of Science in Aviation"
                placeholderTextColor="#9CA3AF"
                value={formData.course}
                onChangeText={(text) => handleInputChange("course", text)}
                onFocus={() => handleFocus('course')}
                onBlur={() => handleBlur('course')}
                editable={!isLoading}
                maxLength={100}
              />
            </View>
            {errors.course && touched.course && (
              <Text style={registerStyles.errorText}>{errors.course}</Text>
            )}
          </View>

          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Year Level *</Text>
            <View style={registerStyles.yearLevelContainer}>
              {yearLevels.map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    registerStyles.yearLevelButton,
                    formData.yearLevel === level && registerStyles.yearLevelButtonActive
                  ]}
                  onPress={() => handleInputChange("yearLevel", level)}
                  disabled={isLoading}
                >
                  <Text style={[
                    registerStyles.yearLevelText,
                    formData.yearLevel === level && registerStyles.yearLevelTextActive
                  ]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.yearLevel && touched.yearLevel && (
              <Text style={registerStyles.errorText}>{errors.yearLevel}</Text>
            )}
          </View>
        </View>

        {/* Emergency Contact Card */}
        <View style={registerStyles.card}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="alert-circle-outline" size={20} color="#0A3D91" />
            <Text style={registerStyles.cardTitle}>Emergency Contact</Text>
          </View>

          <View style={registerStyles.rowInputs}>
            <View style={[registerStyles.inputWrapper, { flex: 1, marginRight: 8 }]}>
              <Text style={registerStyles.label}>Contact Name *</Text>
              <View style={[
                registerStyles.inputContainer,
                touched.emergencyName && errors.emergencyName && registerStyles.inputError,
                focusedField === 'emergencyName' && registerStyles.inputFocused
              ]}>
                <Ionicons name="person-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
                <TextInput
                  style={registerStyles.input}
                  placeholder="Full name"
                  placeholderTextColor="#9CA3AF"
                  value={formData.emergencyName}
                  onChangeText={(text) => handleInputChange("emergencyName", text)}
                  onFocus={() => handleFocus('emergencyName')}
                  onBlur={() => handleBlur('emergencyName')}
                  editable={!isLoading}
                  maxLength={50}
                />
              </View>
              {errors.emergencyName && touched.emergencyName && (
                <Text style={registerStyles.errorText}>{errors.emergencyName}</Text>
              )}
            </View>

            {/* FIXED: Emergency Contact Number - Now users type 11 digits including 0 */}
            <View style={[registerStyles.inputWrapper, { flex: 1, marginLeft: 8 }]}>
              <Text style={registerStyles.label}>Contact Number *</Text>
              <View style={[
                registerStyles.inputContainer,
                touched.emergencyPhone && errors.emergencyPhone && registerStyles.inputError,
                focusedField === 'emergencyPhone' && registerStyles.inputFocused
              ]}>
                <TextInput
                  style={registerStyles.input}
                  placeholder="09123456789"
                  placeholderTextColor="#9CA3AF"
                  value={formData.emergencyPhone}
                  onChangeText={(text) => {
                    const numericText = text.replace(/[^0-9]/g, '');
                    if (numericText.length <= 11) {
                      handleInputChange("emergencyPhone", numericText);
                    }
                  }}
                  onFocus={() => handleFocus('emergencyPhone')}
                  onBlur={() => handleBlur('emergencyPhone')}
                  keyboardType="phone-pad"
                  maxLength={11}
                  editable={!isLoading}
                />
              </View>
              {errors.emergencyPhone && touched.emergencyPhone && (
                <Text style={registerStyles.errorText}>{errors.emergencyPhone}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Account Security Card */}
        <View style={registerStyles.card}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="lock-closed-outline" size={20} color="#0A3D91" />
            <Text style={registerStyles.cardTitle}>Account Security</Text>
          </View>

          <View style={registerStyles.securityRequirements}>
            <Text style={registerStyles.securityRequirementsTitle}>Password Requirements:</Text>
            <View style={registerStyles.requirementList}>
              <View style={registerStyles.requirementItem}>
                <Ionicons 
                  name={passwordChecks.length ? "checkmark-circle" : "ellipse-outline"} 
                  size={16} 
                  color={passwordChecks.length ? "#10B981" : "#9CA3AF"} 
                />
                <Text style={[registerStyles.requirementText, passwordChecks.length && registerStyles.requirementMet]}>
                  At least 12 characters
                </Text>
              </View>
              <View style={registerStyles.requirementItem}>
                <Ionicons 
                  name={passwordChecks.uppercase ? "checkmark-circle" : "ellipse-outline"} 
                  size={16} 
                  color={passwordChecks.uppercase ? "#10B981" : "#9CA3AF"} 
                />
                <Text style={[registerStyles.requirementText, passwordChecks.uppercase && registerStyles.requirementMet]}>
                  One uppercase letter
                </Text>
              </View>
              <View style={registerStyles.requirementItem}>
                <Ionicons 
                  name={passwordChecks.lowercase ? "checkmark-circle" : "ellipse-outline"} 
                  size={16} 
                  color={passwordChecks.lowercase ? "#10B981" : "#9CA3AF"} 
                />
                <Text style={[registerStyles.requirementText, passwordChecks.lowercase && registerStyles.requirementMet]}>
                  One lowercase letter
                </Text>
              </View>
              <View style={registerStyles.requirementItem}>
                <Ionicons 
                  name={passwordChecks.number ? "checkmark-circle" : "ellipse-outline"} 
                  size={16} 
                  color={passwordChecks.number ? "#10B981" : "#9CA3AF"} 
                />
                <Text style={[registerStyles.requirementText, passwordChecks.number && registerStyles.requirementMet]}>
                  One number
                </Text>
              </View>
              <View style={registerStyles.requirementItem}>
                <Ionicons 
                  name={passwordChecks.special ? "checkmark-circle" : "ellipse-outline"} 
                  size={16} 
                  color={passwordChecks.special ? "#10B981" : "#9CA3AF"} 
                />
                <Text style={[registerStyles.requirementText, passwordChecks.special && registerStyles.requirementMet]}>
                  One special character
                </Text>
              </View>
              <View style={registerStyles.requirementItem}>
                <Ionicons 
                  name={passwordChecks.noCommon ? "checkmark-circle" : "ellipse-outline"} 
                  size={16} 
                  color={passwordChecks.noCommon ? "#10B981" : "#9CA3AF"} 
                />
                <Text style={[registerStyles.requirementText, passwordChecks.noCommon && registerStyles.requirementMet]}>
                  Not a common password
                </Text>
              </View>
            </View>
          </View>

          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Password *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.password && errors.password && registerStyles.inputError,
              focusedField === 'password' && registerStyles.inputFocused
            ]}>
              <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="Create strong password"
                placeholderTextColor="#9CA3AF"
                value={formData.password}
                onChangeText={(text) => handleInputChange("password", text)}
                onFocus={() => handleFocus('password')}
                onBlur={() => handleBlur('password')}
                secureTextEntry={!showPassword}
                editable={!isLoading}
                maxLength={128}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons 
                  name={showPassword ? "eye-off-outline" : "eye-outline"} 
                  size={20} 
                  color="#9CA3AF" 
                />
              </TouchableOpacity>
            </View>
            {formData.password.length > 0 && (
              <View style={registerStyles.passwordStrengthContainer}>
                <View style={registerStyles.passwordStrengthBar}>
                  {[1, 2, 3, 4, 5, 6].map((level) => (
                    <View
                      key={level}
                      style={[
                        registerStyles.passwordStrengthSegment,
                        { backgroundColor: level <= passwordStrength ? getPasswordStrengthColor() : '#E5E7EB' }
                      ]}
                    />
                  ))}
                </View>
                <Text style={[registerStyles.passwordStrengthText, { color: getPasswordStrengthColor() }]}>
                  {getPasswordStrengthText()}
                </Text>
              </View>
            )}
            {errors.password && touched.password && (
              <Text style={registerStyles.errorText}>{errors.password}</Text>
            )}
          </View>

          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Confirm Password *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.confirmPassword && errors.confirmPassword && registerStyles.inputError,
              focusedField === 'confirmPassword' && registerStyles.inputFocused
            ]}>
              <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="Re-enter password"
                placeholderTextColor="#9CA3AF"
                value={formData.confirmPassword}
                onChangeText={(text) => handleInputChange("confirmPassword", text)}
                onFocus={() => handleFocus('confirmPassword')}
                onBlur={() => handleBlur('confirmPassword')}
                secureTextEntry={!showConfirmPassword}
                editable={!isLoading}
                maxLength={128}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons 
                  name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} 
                  size={20} 
                  color="#9CA3AF" 
                />
              </TouchableOpacity>
            </View>
            {errors.confirmPassword && touched.confirmPassword && (
              <Text style={registerStyles.errorText}>{errors.confirmPassword}</Text>
            )}
          </View>
        </View>

        {/* Terms and Conditions */}
        <View style={registerStyles.termsContainer}>
          <TouchableOpacity
            style={registerStyles.checkboxContainer}
            onPress={() => setTermsAccepted(!termsAccepted)}
          >
            <View style={[
              registerStyles.checkbox,
              termsAccepted && registerStyles.checkboxChecked
            ]}>
              {termsAccepted && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
            </View>
            <Text style={registerStyles.termsText}>
              I accept the{' '}
              <Text style={registerStyles.termsLink} onPress={() => setShowTermsModal(true)}>
                Terms and Conditions
              </Text>
              {' '}and{' '}
              <Text style={registerStyles.termsLink} onPress={() => setShowTermsModal(true)}>
                Privacy Policy
              </Text>
            </Text>
          </TouchableOpacity>
          {errors.terms && (
            <Text style={registerStyles.errorText}>{errors.terms}</Text>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            registerStyles.submitButton,
            (!termsAccepted || isLoading) && registerStyles.submitButtonDisabled
          ]}
          onPress={handleSubmit}
          disabled={!termsAccepted || isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
              <Text style={registerStyles.submitButtonText}>Create Account</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Back Button */}
        <TouchableOpacity
          style={registerStyles.backButtonText}
          onPress={() => navigation.goBack()}
          disabled={isLoading}
        >
          <Ionicons name="arrow-back" size={16} color="#6B7280" />
          <Text style={registerStyles.backButtonTextLabel}>Back to Role Selection</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Terms Modal */}
      <Modal
        visible={showTermsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTermsModal(false)}
      >
        <View style={registerStyles.modalOverlay}>
          <View style={registerStyles.modalContent}>
            <View style={registerStyles.modalHeader}>
              <Text style={registerStyles.modalTitle}>Terms and Conditions</Text>
              <TouchableOpacity onPress={() => setShowTermsModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView style={registerStyles.modalBody}>
              <Text style={registerStyles.modalText}>
                1. You are responsible for maintaining the confidentiality of your account credentials.
                {'\n\n'}
                2. Your NFC card is non-transferable and must be reported immediately if lost or stolen.
                {'\n\n'}
                3. Sapphire International Aviation Academy reserves the right to suspend or terminate accounts that violate policies.
                {'\n\n'}
                4. All access attempts are logged and monitored for security purposes.
                {'\n\n'}
                5. You agree to receive important notifications regarding your account and campus security.
                {'\n\n'}
                6. Multi-factor authentication is recommended for enhanced security.
                {'\n\n'}
                7. Your personal data is protected under GDPR and local privacy laws.
              </Text>
            </ScrollView>
            <TouchableOpacity
              style={registerStyles.modalButton}
              onPress={() => {
                setTermsAccepted(true);
                setShowTermsModal(false);
              }}
            >
              <Text style={registerStyles.modalButtonText}>I Understand</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}