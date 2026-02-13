import React, { useState, useCallback, useEffect } from "react";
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
import registerStyles from "../styles/SecurityRegisterStyles";
import ApiService from "../utils/ApiService";

export default function SecurityRegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    badgeNumber: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    shift: "day",
    supervisor: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState({});
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
    noCommon: false,
  });

  const shifts = ["day", "night", "rotating"];

  // Common weak passwords blacklist
  const COMMON_PASSWORDS = [
    "password123", "admin123", "security123", "welcome123", 
    "password1", "12345678", "qwerty123", "abc12345",
    "security2024", "password!", "admin2024", "letmein123",
    "badge123", "sec12345", "guard2024"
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
        setDeviceInfo({ deviceId, platform: Platform.OS });
      } catch (error) {
        console.log("Device info error:", error);
      }
    };
    getDeviceInfo();
  }, []);

  // ============ ENHANCED PASSWORD VALIDATION ============
  const validatePasswordStrength = useCallback((password) => {
    const checks = {
      length: password.length >= 12, // Security requires even stronger: 12+ chars
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
      noCommon: !COMMON_PASSWORDS.some(common => 
        password.toLowerCase().includes(common)
      ),
    };
    setPasswordChecks(checks);
    
    const strength = Object.values(checks).filter(Boolean).length;
    setPasswordStrength(strength);
    return checks;
  }, []);

  // ============ ENHANCED VALIDATION ============
  const validate = useCallback(() => {
    const newErrors = {};

    // Badge Number validation
    if (!formData.badgeNumber.trim()) {
      newErrors.badgeNumber = "Badge number is required";
    } else if (!/^SEC-\d{4}$/.test(formData.badgeNumber)) {
      newErrors.badgeNumber = "Format: SEC- followed by 4 digits (e.g., SEC-1234)";
    }

    // First Name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s-']+$/.test(formData.firstName.trim())) {
      newErrors.firstName = "First name contains invalid characters";
    } else if (formData.firstName.trim().length > 50) {
      newErrors.firstName = "First name is too long";
    }

    // Last Name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s-']+$/.test(formData.lastName.trim())) {
      newErrors.lastName = "Last name contains invalid characters";
    } else if (formData.lastName.trim().length > 50) {
      newErrors.lastName = "Last name is too long";
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    } else if (formData.email.length > 254) {
      newErrors.email = "Email is too long";
    } else if (formData.email.includes('+')) {
      newErrors.email = "Email contains invalid characters";
    }

    // Phone validation (Philippines format)
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else {
      const cleanPhone = formData.phone.replace(/\s/g, '');
      if (!/^(09|\+639)\d{9}$/.test(cleanPhone)) {
        newErrors.phone = "Enter a valid Philippine mobile number (09xxxxxxxxx)";
      } else if (cleanPhone.length > 13) {
        newErrors.phone = "Phone number is too long";
      }
    }

    // Shift validation
    if (!formData.shift) {
      newErrors.shift = "Shift is required";
    }

    // Supervisor validation
    if (!formData.supervisor.trim()) {
      newErrors.supervisor = "Supervisor name is required";
    } else if (formData.supervisor.trim().length < 2) {
      newErrors.supervisor = "Enter a valid supervisor name";
    } else if (formData.supervisor.trim().length > 100) {
      newErrors.supervisor = "Supervisor name is too long";
    }

    // Password validation (strict - security requires higher standards)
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
  }, [formData, validatePasswordStrength, termsAccepted]);

  // ============ SECURE DATA HANDLING ============
  const sanitizeInput = useCallback((input) => {
    if (!input) return '';
    return input
      .replace(/[<>'"]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .trim();
  }, []);

  const hashData = useCallback(async (data) => {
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
  }, []);

  const generateSessionId = useCallback(async () => {
    try {
      const timestamp = Date.now().toString();
      const random = Math.random().toString(36).substring(2);
      const data = timestamp + random + (deviceInfo.deviceId || '');
      return await hashData(data);
    } catch (error) {
      return Math.random().toString(36).substring(2);
    }
  }, [deviceInfo.deviceId, hashData]);

  // ============ HANDLERS ============
  const handleInputChange = useCallback((field, value) => {
    // Prevent extremely long inputs
    if (value.length > 500) return;
    
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === "password") {
      validatePasswordStrength(value);
    }
    
    if (field === "badgeNumber") {
      // Auto-format badge number
      value = value.toUpperCase();
    }
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  }, [errors, validatePasswordStrength]);

  const handleBlur = useCallback((field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    setFocusedField(null);
    validate();
  }, [validate]);

  const handleFocus = useCallback((field) => {
    setFocusedField(field);
  }, []);

// ============ FIXED: RESET TO LOGIN ============
const resetToLogin = useCallback(async () => {
  try {
    await AsyncStorage.multiRemove(["authToken", "userToken", "currentUser", "isNewRegistration"]);
    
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
}, [navigation]);

  // ============ FORM SUBMISSION ============
  const handleSubmit = useCallback(async () => {
    if (!validate()) {
      Alert.alert("Validation Error", "Please fix the errors in the form.");
      return;
    }

    setIsLoading(true);

    try {
      // Sanitize all inputs
      const sanitizedData = {
        firstName: sanitizeInput(formData.firstName),
        lastName: sanitizeInput(formData.lastName),
        badgeNumber: sanitizeInput(formData.badgeNumber).toUpperCase(),
        email: sanitizeInput(formData.email).toLowerCase(),
        phone: sanitizeInput(formData.phone.replace(/\s/g, '')),
        supervisor: sanitizeInput(formData.supervisor),
        shift: formData.shift,
        password: formData.password, // Will be hashed by backend with bcrypt
        role: "security",
        accessLevel: "security",
        permissions: ["monitoring", "access_control", "incident_reporting", "patrol"],
        deviceInfo: {
          deviceId: deviceInfo.deviceId || 'unknown',
          platform: Platform.OS,
          timestamp: new Date().toISOString(),
        },
        sessionId: await generateSessionId(),
      };

      console.log("📤 Sending secure security registration data");

      const response = await ApiService.register(sanitizedData);
      console.log("✅ Registration response:", response);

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
              'lastSecurityRegistration', 
              JSON.stringify({
                timestamp: new Date().toISOString(),
                email: sanitizedData.email,
                badgeNumber: sanitizedData.badgeNumber
              })
            );
          }
        } catch (error) {
          console.log("Secure store error:", error);
        }

        await AsyncStorage.setItem("isNewRegistration", "true");

        Alert.alert(
          "✅ Registration Successful!",
          `Welcome ${sanitizedData.firstName}! Your security account has been created.\n\n` +
          `🆔 NFC Card ID: ${response.user?.nfcCardId || "N/A"}\n` +
          `🛡️ Badge Number: ${sanitizedData.badgeNumber}\n` +
          `⏰ Shift: ${formData.shift}\n` +
          `👮 Supervisor: ${sanitizedData.supervisor}\n\n` +
          `🔐 SECURITY NOTICE:\n` +
          `• This account has access to sensitive systems\n` +
          `• Never share your credentials\n` +
          `• Report lost badge immediately\n` +
          `• Background check required\n\n` +
          `Please log in with your credentials.`,
          [
            {
              text: "🔐 Go to Login",
              onPress: resetToLogin,
              style: "default",
            },
          ]
        );

        // Reset form
        setFormData({
          badgeNumber: "",
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          shift: "day",
          supervisor: "",
          password: "",
          confirmPassword: "",
        });
        setErrors({});
        setTouched({});
        setPasswordStrength(0);
        setTermsAccepted(false);
      } else {
        Alert.alert("Registration Failed", response.error || response.message || "Unknown error occurred");
      }
    } catch (error) {
      console.error("❌ Registration error:", error);

      let errorMessage = "Registration failed. Please try again.";

      if (error.message?.includes("Email already registered")) {
        errorMessage = "This email is already registered. Please use a different email or login.";
      } else if (error.message?.includes("badgeNumber")) {
        errorMessage = "This badge number already exists. Please verify and try again.";
      } else if (error.message?.includes("Network request failed")) {
        errorMessage = "Cannot connect to server. Please check your internet connection.";
      } else if (error.message?.includes("timeout")) {
        errorMessage = "Request timed out. Please try again.";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }

      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [formData, validate, resetToLogin, sanitizeInput, deviceInfo.deviceId, generateSessionId]);

  // ============ PASSWORD STRENGTH UI ============
  const getPasswordStrengthColor = useCallback(() => {
    const colors = ["#E5E7EB", "#EF4444", "#F59E0B", "#10B981", "#059669", "#0A3D91", "#0A3D91"];
    return colors[passwordStrength] || colors[0];
  }, [passwordStrength]);

  const getPasswordStrengthText = useCallback(() => {
    const texts = ["Enter password", "Very Weak", "Weak", "Fair", "Good", "Strong", "Very Strong"];
    return texts[passwordStrength] || texts[0];
  }, [passwordStrength]);

  // ============ LOADING STATE ============
  if (isLoading) {
    return (
      <View style={registerStyles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#DC2626" />
        <ActivityIndicator size="large" color="#DC2626" />
        <Text style={registerStyles.loadingText}>Creating secure security account...</Text>
        <Text style={registerStyles.loadingSubtext}>Please wait</Text>
      </View>
    );
  }

  // ============ RENDER ============
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={registerStyles.scrollContainer}
      >
        {/* Header */}
        <View style={[registerStyles.header, { backgroundColor: "#DC2626" }]}>
          <TouchableOpacity
            style={registerStyles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={registerStyles.headerContent}>
            <Text style={registerStyles.headerTitle}>Security Registration</Text>
            <Text style={registerStyles.headerSubtitle}>Secure Personnel Account</Text>
          </View>
        </View>

        {/* Security Notice - Enhanced for Security Personnel */}
        <View style={[registerStyles.securityNotice, { borderColor: "#DC2626" }]}>
          <Ionicons name="shield-checkmark" size={20} color="#DC2626" />
          <Text style={[registerStyles.securityText, { color: "#DC2626" }]}>
            🔒 High Security Clearance • Background Check Required • 256-bit SSL
          </Text>
        </View>

        {/* Security Credentials Card */}
        <View style={[registerStyles.card, { borderLeftWidth: 4, borderLeftColor: "#DC2626" }]}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="shield-outline" size={20} color="#DC2626" />
            <Text style={registerStyles.cardTitle}>Security Credentials</Text>
          </View>

          {/* Badge Number */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Badge Number *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.badgeNumber && errors.badgeNumber && registerStyles.inputError,
              focusedField === 'badgeNumber' && registerStyles.inputFocused
            ]}>
              <Ionicons name="badge-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="SEC-1234"
                placeholderTextColor="#9CA3AF"
                value={formData.badgeNumber}
                onChangeText={(text) => handleInputChange("badgeNumber", text.toUpperCase())}
                onFocus={() => handleFocus('badgeNumber')}
                onBlur={() => handleBlur('badgeNumber')}
                editable={!isLoading}
                maxLength={8}
                autoCapitalize="characters"
              />
            </View>
            <Text style={registerStyles.helperText}>Format: SEC- followed by 4 digits</Text>
            {errors.badgeNumber && touched.badgeNumber && (
              <Text style={registerStyles.errorText}>{errors.badgeNumber}</Text>
            )}
          </View>

          {/* Name Row */}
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

          {/* Email */}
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
                placeholder="security@sapphire.edu"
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

          {/* Phone */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Mobile Number *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.phone && errors.phone && registerStyles.inputError,
              focusedField === 'phone' && registerStyles.inputFocused
            ]}>
              <Ionicons name="call-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="09123456789"
                placeholderTextColor="#9CA3AF"
                value={formData.phone}
                onChangeText={(text) => handleInputChange("phone", text)}
                onFocus={() => handleFocus('phone')}
                onBlur={() => handleBlur('phone')}
                keyboardType="phone-pad"
                maxLength={13}
                editable={!isLoading}
              />
            </View>
            {errors.phone && touched.phone && (
              <Text style={registerStyles.errorText}>{errors.phone}</Text>
            )}
          </View>

          {/* Shift Selection */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Shift Assignment *</Text>
            <View style={registerStyles.shiftContainer}>
              {shifts.map((shift) => (
                <TouchableOpacity
                  key={shift}
                  style={[
                    registerStyles.shiftButton,
                    formData.shift === shift && registerStyles.shiftButtonActive
                  ]}
                  onPress={() => handleInputChange("shift", shift)}
                  onBlur={() => handleBlur("shift")}
                  disabled={isLoading}
                >
                  <Text style={[
                    registerStyles.shiftText,
                    formData.shift === shift && registerStyles.shiftTextActive
                  ]}>
                    {shift.charAt(0).toUpperCase() + shift.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.shift && touched.shift && (
              <Text style={registerStyles.errorText}>{errors.shift}</Text>
            )}
          </View>

          {/* Supervisor */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Supervisor *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.supervisor && errors.supervisor && registerStyles.inputError,
              focusedField === 'supervisor' && registerStyles.inputFocused
            ]}>
              <Ionicons name="person-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="Enter supervisor's full name"
                placeholderTextColor="#9CA3AF"
                value={formData.supervisor}
                onChangeText={(text) => handleInputChange("supervisor", text)}
                onFocus={() => handleFocus('supervisor')}
                onBlur={() => handleBlur('supervisor')}
                editable={!isLoading}
                maxLength={100}
              />
            </View>
            {errors.supervisor && touched.supervisor && (
              <Text style={registerStyles.errorText}>{errors.supervisor}</Text>
            )}
          </View>
        </View>

        {/* Account Security Card - Enhanced for Security Personnel */}
        <View style={registerStyles.card}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="lock-closed-outline" size={20} color="#DC2626" />
            <Text style={registerStyles.cardTitle}>Security Password</Text>
          </View>

          <View style={[registerStyles.securityRequirements, { borderColor: "#DC2626" }]}>
            <Text style={registerStyles.securityRequirementsTitle}>Security Password Requirements:</Text>
            <Text style={[registerStyles.securitySubtext, { color: "#DC2626" }]}>
              Security personnel require higher password standards
            </Text>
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

          {/* Password */}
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
                placeholder="Create strong security password"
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

          {/* Confirm Password */}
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
                placeholder="Re-enter security password"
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
            {formData.password && formData.confirmPassword && formData.password === formData.confirmPassword && (
              <Text style={registerStyles.successText}>✓ Passwords match</Text>
            )}
            {errors.confirmPassword && touched.confirmPassword && (
              <Text style={registerStyles.errorText}>{errors.confirmPassword}</Text>
            )}
          </View>
        </View>

        {/* Security Clearance Notice */}
        <View style={[registerStyles.card, registerStyles.clearanceCard]}>
          <View style={registerStyles.clearanceHeader}>
            <Ionicons name="warning" size={24} color="#DC2626" />
            <Text style={registerStyles.clearanceTitle}>Security Clearance Required</Text>
          </View>
          <Text style={registerStyles.clearanceText}>
            • This registration requires additional verification and background check
          </Text>
          <Text style={registerStyles.clearanceText}>
            • You will be contacted by HR for document submission
          </Text>
          <Text style={registerStyles.clearanceText}>
            • Access to sensitive systems is monitored and logged
          </Text>
          <Text style={registerStyles.clearanceText}>
            • Unauthorized access attempts will result in immediate account suspension
          </Text>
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
              I acknowledge that I am applying for{' '}
              <Text style={{ color: "#DC2626", fontWeight: "700" }}>SECURITY CLEARANCE</Text> and
              accept the{' '}
              <Text style={registerStyles.termsLink} onPress={() => setShowTermsModal(true)}>
                Terms and Conditions
              </Text>
              {' '}and{' '}
              <Text style={registerStyles.termsLink} onPress={() => setShowTermsModal(true)}>
                Security Policy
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
            (!termsAccepted || isLoading) && registerStyles.submitButtonDisabled,
            { backgroundColor: "#DC2626" }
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
              <Text style={registerStyles.submitButtonText}>Register as Security Personnel</Text>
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
              <Text style={registerStyles.modalTitle}>Security Terms & Conditions</Text>
              <TouchableOpacity onPress={() => setShowTermsModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView style={registerStyles.modalBody}>
              <Text style={registerStyles.modalText}>
                1. CONFIDENTIALITY: As security personnel, you are granted access to sensitive monitoring systems and must maintain strict confidentiality.
                {'\n\n'}
                2. BACKGROUND CHECK: All security registrations require a comprehensive background check and verification of credentials.
                {'\n\n'}
                3. BADGE SECURITY: Your badge number is unique and non-transferable. Report lost or stolen badges immediately to your supervisor.
                {'\n\n'}
                4. ACCESS MONITORING: All access attempts, successful or denied, are logged and regularly audited by security administration.
                {'\n\n'}
                5. INCIDENT REPORTING: Any security incidents or policy violations must be reported within 24 hours.
                {'\n\n'}
                6. SHIFT COMPLIANCE: You are responsible for adhering to your assigned shift schedule and handover procedures.
                {'\n\n'}
                7. TRAINING REQUIREMENT: Security personnel must complete mandatory annual training on access control systems.
                {'\n\n'}
                8. ACCOUNT SUSPENSION: Violation of security policies may result in immediate account suspension and disciplinary action.
                {'\n\n'}
                9. DATA PRIVACY: You acknowledge that your personal information will be processed in accordance with our Privacy Policy.
                {'\n\n'}
                10. LEGAL COMPLIANCE: You agree to comply with all applicable laws, regulations, and institutional policies.
              </Text>
            </ScrollView>
            <TouchableOpacity
              style={[registerStyles.modalButton, { backgroundColor: "#DC2626" }]}
              onPress={() => {
                setTermsAccepted(true);
                setShowTermsModal(false);
              }}
            >
              <Text style={registerStyles.modalButtonText}>I Acknowledge & Accept</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}