import React, { useState, useCallback, useMemo, useEffect } from "react";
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
  Dimensions,
  Modal,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommonActions } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as Application from 'expo-application';
import styles from "../styles/mainStyles";
import registerStyles from "../styles/StaffRegisterStyles";
import ApiService from "../utils/ApiService";

const { width } = Dimensions.get("window");

export default function StaffRegisterScreen({ navigation }) {
  // ============ CONSTANTS & CONFIG ============
  const DEPARTMENTS = useMemo(() => [
    "Administration",
    "Academic",
    "Security",
    "Maintenance",
    "Finance",
    "HR",
    "IT Support",
  ], []);

  const POSITIONS = useMemo(() => [
    "Administrator",
    "Professor",
    "Instructor",
    "Security Officer",
    "Maintenance Staff",
    "Finance Officer",
    "HR Manager",
    "IT Specialist",
  ], []);

  const ACCESS_LEVELS = useMemo(() => [
    { label: "Standard", value: "standard", description: "Basic access to common areas" },
    { label: "Restricted", value: "restricted", description: "Limited access, specific zones only" },
    { label: "Full Access", value: "full", description: "Most areas except admin" },
    { label: "Admin Only", value: "admin", description: "Complete system access" },
  ], []);

  // Common weak passwords blacklist
  const COMMON_PASSWORDS = useMemo(() => [
    "password123", "admin123", "staff123", "welcome123", 
    "password1", "12345678", "qwerty123", "abc12345",
    "staff2024", "password!", "admin2024", "letmein123"
  ], []);

  // ============ FORM STATE ============
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    staffId: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    accessLevel: "standard",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  // ============ PASSWORD VALIDATION ============
  const validatePasswordStrength = useCallback((password) => {
    const checks = {
      length: password.length >= 12,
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
  }, [COMMON_PASSWORDS]);

  // ============ ENHANCED VALIDATION RULES ============
  const validationRules = useMemo(() => ({
    firstName: (value) => {
      if (!value.trim()) return "First name is required";
      if (value.trim().length < 2) return "First name must be at least 2 characters";
      if (!/^[a-zA-Z\s-']+$/.test(value.trim())) return "First name contains invalid characters";
      if (value.trim().length > 50) return "First name is too long";
      return null;
    },
    lastName: (value) => {
      if (!value.trim()) return "Last name is required";
      if (value.trim().length < 2) return "Last name must be at least 2 characters";
      if (!/^[a-zA-Z\s-']+$/.test(value.trim())) return "Last name contains invalid characters";
      if (value.trim().length > 50) return "Last name is too long";
      return null;
    },
    staffId: (value) => {
      if (!value.trim()) return "Staff ID is required";
      if (!/^STAFF\d{5}$/.test(value)) return "Format: STAFF followed by 5 digits";
      return null;
    },
    email: (value) => {
      if (!value.trim()) return "Email is required";
      if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) return "Email is invalid";
      if (value.length > 254) return "Email is too long";
      if (value.includes('+')) return "Email contains invalid characters";
      return null;
    },
    phone: (value) => {
      if (!value.trim()) return "Phone number is required";
      const cleanPhone = value.replace(/\s/g, '');
      if (!/^(09|\+639)\d{9}$/.test(cleanPhone)) return "Enter a valid Philippine mobile number (09xxxxxxxxx)";
      if (cleanPhone.length > 13) return "Phone number is too long";
      return null;
    },
    department: (value) => !value ? "Department is required" : null,
    position: (value) => !value ? "Position is required" : null,
    password: (value) => {
      if (!value) return "Password is required";
      const checks = validatePasswordStrength(value);
      if (!checks.length) return "Password must be at least 12 characters";
      if (!checks.uppercase) return "Include at least one uppercase letter";
      if (!checks.lowercase) return "Include at least one lowercase letter";
      if (!checks.number) return "Include at least one number";
      if (!checks.special) return "Include at least one special character";
      if (!checks.noCommon) return "Password is too common, choose a stronger one";
      return null;
    },
    confirmPassword: (value, allData) => {
      if (!value) return "Please confirm your password";
      if (value !== allData.password) return "Passwords do not match";
      return null;
    },
  }), [validatePasswordStrength]);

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

  // ============ VALIDATION ============
  const validateField = useCallback((field, value) => {
    const rule = validationRules[field];
    if (!rule) return null;
    
    if (field === "confirmPassword") {
      return rule(value, formData);
    }
    return rule(value);
  }, [validationRules, formData]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    
    Object.keys(validationRules).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // Terms acceptance
    if (!termsAccepted) {
      newErrors.terms = "You must accept the Terms and Conditions";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, validateField, validationRules, termsAccepted]);

  // ============ HANDLERS ============
  const handleInputChange = useCallback((field, value) => {
    // Prevent extremely long inputs
    if (value.length > 500) return;
    
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === "password") {
      validatePasswordStrength(value);
    }
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
    
    if (touched[field]) {
      const error = validateField(field, value);
      if (error) {
        setErrors(prev => ({ ...prev, [field]: error }));
      }
    }
  }, [errors, touched, validateField, validatePasswordStrength]);

  const handleBlur = useCallback((field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    setFocusedField(null);
    const error = validateField(field, formData[field]);
    if (error) {
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  }, [formData, validateField]);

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
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fix the errors in the form.");
      return;
    }

    setIsLoading(true);

    try {
      // Sanitize all inputs
      const sanitizedData = {
        firstName: sanitizeInput(formData.firstName),
        lastName: sanitizeInput(formData.lastName),
        staffId: sanitizeInput(formData.staffId).toUpperCase(),
        email: sanitizeInput(formData.email).toLowerCase(),
        phone: sanitizeInput(formData.phone.replace(/\s/g, '')),
        department: formData.department,
        position: formData.position,
        accessLevel: formData.accessLevel,
        password: formData.password, // Will be hashed by backend with bcrypt
        role: "staff",
        deviceInfo: {
          deviceId: deviceInfo.deviceId || 'unknown',
          platform: Platform.OS,
          timestamp: new Date().toISOString(),
        },
        sessionId: await generateSessionId(),
      };

      console.log("📤 Sending secure staff registration data");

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
              'lastStaffRegistration', 
              JSON.stringify({
                timestamp: new Date().toISOString(),
                email: sanitizedData.email,
                staffId: sanitizedData.staffId
              })
            );
          }
        } catch (error) {
          console.log("Secure store error:", error);
        }

        await AsyncStorage.setItem("isNewRegistration", "true");

        Alert.alert(
          "✅ Registration Successful!",
          `Welcome aboard, ${sanitizedData.firstName}!\n\n` +
          `🆔 NFC Card ID: ${response.user?.nfcCardId || "N/A"}\n` +
          `🏢 Department: ${formData.department}\n` +
          `👔 Position: ${formData.position}\n\n` +
          `🔐 SECURITY NOTICE:\n` +
          `• Store your NFC card securely\n` +
          `• Never share your credentials\n` +
          `• Use strong, unique passwords\n\n` +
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
          firstName: "",
          lastName: "",
          staffId: "",
          email: "",
          phone: "",
          department: "",
          position: "",
          accessLevel: "standard",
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
      } else if (error.message?.includes("staffId")) {
        errorMessage = "This Staff ID already exists. Please verify and try again.";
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
  }, [formData, validateForm, resetToLogin, sanitizeInput, deviceInfo.deviceId, generateSessionId]);

  // ============ UI HELPERS ============
  const getPasswordStrengthColor = useCallback(() => {
    const colors = ["#E5E7EB", "#EF4444", "#F59E0B", "#10B981", "#059669", "#0A3D91", "#0A3D91"];
    return colors[passwordStrength] || colors[0];
  }, [passwordStrength]);

  const getPasswordStrengthText = useCallback(() => {
    const texts = ["Enter password", "Very Weak", "Weak", "Fair", "Good", "Strong", "Very Strong"];
    return texts[passwordStrength] || texts[0];
  }, [passwordStrength]);

  // ============ RENDER ============
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
      
      <ScrollView 
        contentContainerStyle={registerStyles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
            <Text style={registerStyles.headerTitle}>Staff Registration</Text>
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

        {/* Staff Information Card */}
        <View style={registerStyles.card}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="briefcase-outline" size={20} color="#0A3D91" />
            <Text style={registerStyles.cardTitle}>Staff Information</Text>
          </View>

          {/* Staff ID */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Staff ID *</Text>
            <View style={[
              registerStyles.inputContainer,
              touched.staffId && errors.staffId && registerStyles.inputError,
              focusedField === 'staffId' && registerStyles.inputFocused
            ]}>
              <Ionicons name="id-card-outline" size={20} color="#9CA3AF" style={registerStyles.inputIcon} />
              <TextInput
                style={registerStyles.input}
                placeholder="STAFF12345"
                placeholderTextColor="#9CA3AF"
                value={formData.staffId}
                onChangeText={(text) => handleInputChange("staffId", text.toUpperCase())}
                onFocus={() => handleFocus('staffId')}
                onBlur={() => handleBlur('staffId')}
                editable={!isLoading}
                maxLength={10}
                autoCapitalize="characters"
              />
            </View>
            <Text style={registerStyles.helperText}>Format: STAFF followed by 5 digits</Text>
            {errors.staffId && touched.staffId && (
              <Text style={registerStyles.errorText}>{errors.staffId}</Text>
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
                placeholder="staff@sapphire.edu"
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

          {/* Department */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Department *</Text>
            <View style={registerStyles.optionsContainer}>
              {DEPARTMENTS.map((dept) => (
                <TouchableOpacity
                  key={dept}
                  style={[
                    registerStyles.optionButton,
                    formData.department === dept && registerStyles.optionButtonActive
                  ]}
                  onPress={() => handleInputChange("department", dept)}
                  onBlur={() => handleBlur("department")}
                  disabled={isLoading}
                >
                  <Text style={[
                    registerStyles.optionText,
                    formData.department === dept && registerStyles.optionTextActive
                  ]}>
                    {dept}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.department && touched.department && (
              <Text style={registerStyles.errorText}>{errors.department}</Text>
            )}
          </View>

          {/* Position */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Position *</Text>
            <View style={registerStyles.optionsContainer}>
              {POSITIONS.map((pos) => (
                <TouchableOpacity
                  key={pos}
                  style={[
                    registerStyles.optionButton,
                    formData.position === pos && registerStyles.optionButtonActive
                  ]}
                  onPress={() => handleInputChange("position", pos)}
                  onBlur={() => handleBlur("position")}
                  disabled={isLoading}
                >
                  <Text style={[
                    registerStyles.optionText,
                    formData.position === pos && registerStyles.optionTextActive
                  ]}>
                    {pos}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.position && touched.position && (
              <Text style={registerStyles.errorText}>{errors.position}</Text>
            )}
          </View>

          {/* Access Level */}
          <View style={registerStyles.inputWrapper}>
            <Text style={registerStyles.label}>Access Level</Text>
            <Text style={registerStyles.helperText}>Determines which areas you can access</Text>
            {ACCESS_LEVELS.map((level) => (
              <TouchableOpacity
                key={level.value}
                style={[
                  registerStyles.radioOption,
                  formData.accessLevel === level.value && registerStyles.radioOptionActive
                ]}
                onPress={() => handleInputChange("accessLevel", level.value)}
                disabled={isLoading}
              >
                <View style={registerStyles.radioButton}>
                  {formData.accessLevel === level.value && (
                    <View style={registerStyles.radioButtonInner} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[
                    registerStyles.radioLabel,
                    formData.accessLevel === level.value && registerStyles.radioLabelActive
                  ]}>
                    {level.label}
                  </Text>
                  <Text style={registerStyles.radioDescription}>
                    {level.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Account Security Card */}
        <View style={registerStyles.card}>
          <View style={registerStyles.cardHeader}>
            <Ionicons name="lock-closed-outline" size={20} color="#0A3D91" />
            <Text style={registerStyles.cardTitle}>Account Security</Text>
          </View>

          {/* Password Requirements */}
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
            {formData.password && formData.confirmPassword && formData.password === formData.confirmPassword && (
              <Text style={registerStyles.successText}>✓ Passwords match</Text>
            )}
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
              <Text style={registerStyles.submitButtonText}>Create Secure Account</Text>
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
                2. Your staff ID and NFC card are non-transferable and must be reported immediately if lost or stolen.
                {'\n\n'}
                3. Access levels determine your permissions. Unauthorized access attempts will be logged and investigated.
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