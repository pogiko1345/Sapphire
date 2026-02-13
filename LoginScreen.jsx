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
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import loginStyles from "../styles/LoginStyles";
import { Ionicons } from "@expo/vector-icons";
import ApiService from "../utils/ApiService";

export default function LoginScreen({ navigation }) {
  // ============ STATE MANAGEMENT ============
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [errors, setErrors] = useState({});
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // OTP States
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpTimer, setOtpTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [tempToken, setTempToken] = useState(null);
  const [userData, setUserData] = useState(null);
  const [otpMethod, setOtpMethod] = useState('sms');
  const [showPhoneInput, setShowPhoneInput] = useState(false);

  // ============ FORGOT PASSWORD STATES ============
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetEmailError, setResetEmailError] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetOtpError, setResetOtpError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [confirmNewPasswordError, setConfirmNewPasswordError] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [resetToken, setResetToken] = useState(null);
  const [resetTimer, setResetTimer] = useState(60);
  const [canResendReset, setCanResendReset] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  // ============ AUTH CHECK ============
  useEffect(() => {
    checkAuthAndConnection();
  }, []);

  useEffect(() => {
    let interval;
    if (otpSent && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    } else if (otpTimer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [otpSent, otpTimer]);

  useEffect(() => {
    let interval;
    if (resetStep === 2 && resetTimer > 0) {
      interval = setInterval(() => {
        setResetTimer((prev) => prev - 1);
      }, 1000);
    } else if (resetTimer === 0) {
      setCanResendReset(true);
    }
    return () => clearInterval(interval);
  }, [resetStep, resetTimer]);

  const checkAuthAndConnection = async () => {
    try {
      const connected = await ApiService.testConnection();
      setApiConnected(connected);
      
      const isNewRegistration = await AsyncStorage.getItem('isNewRegistration');
      
      if (isNewRegistration === 'true') {
        console.log("📝 New registration detected - clearing token");
        await AsyncStorage.multiRemove(['authToken', 'userToken', 'currentUser', 'isNewRegistration']);
        setIsCheckingAuth(false);
        return;
      }
      
      const token = await AsyncStorage.getItem('authToken');
      const userJson = await AsyncStorage.getItem('currentUser');
      
      if (token && userJson) {
        const user = JSON.parse(userJson);
        console.log("🔑 Auto-login detected for:", user.email);
        const route = getInitialRoute(user);
        navigation.reset({
          index: 0,
          routes: [{ name: route }],
        });
      }
    } catch (error) {
      console.error("Auth check error:", error);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  // ============ VALIDATION ============
  const validateForm = () => {
    const newErrors = {};
    
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email";
    }
    
    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============ FORGOT PASSWORD VALIDATION ============
  const validateResetEmailField = () => {
    if (!resetEmail.trim()) {
      setResetEmailError("Email is required");
      Alert.alert("Validation Error", "Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      setResetEmailError("Please enter a valid email address");
      Alert.alert("Validation Error", "Please enter a valid email address");
      return false;
    }
    setResetEmailError("");
    return true;
  };

  const validateResetOtpField = () => {
    if (!resetOtp.trim()) {
      setResetOtpError("Verification code is required");
      Alert.alert("Validation Error", "Verification code is required");
      return false;
    }
    if (resetOtp.length !== 6) {
      setResetOtpError("Code must be 6 digits");
      Alert.alert("Validation Error", "Verification code must be 6 digits");
      return false;
    }
    if (!/^\d+$/.test(resetOtp)) {
      setResetOtpError("Code must contain only numbers");
      Alert.alert("Validation Error", "Verification code must contain only numbers");
      return false;
    }
    setResetOtpError("");
    return true;
  };

  const validateNewPasswordField = () => {
    let isValid = true;
    let errorMessage = "";
    
    if (!newPassword) {
      errorMessage = "Password is required";
      setNewPasswordError(errorMessage);
      Alert.alert("Validation Error", errorMessage);
      isValid = false;
    } else if (newPassword.length < 8) {
      errorMessage = "Password must be at least 8 characters";
      setNewPasswordError(errorMessage);
      Alert.alert("Validation Error", errorMessage);
      isValid = false;
    } else if (!/[A-Z]/.test(newPassword)) {
      errorMessage = "Password must contain at least one uppercase letter";
      setNewPasswordError(errorMessage);
      Alert.alert("Validation Error", errorMessage);
      isValid = false;
    } else if (!/[a-z]/.test(newPassword)) {
      errorMessage = "Password must contain at least one lowercase letter";
      setNewPasswordError(errorMessage);
      Alert.alert("Validation Error", errorMessage);
      isValid = false;
    } else if (!/[0-9]/.test(newPassword)) {
      errorMessage = "Password must contain at least one number";
      setNewPasswordError(errorMessage);
      Alert.alert("Validation Error", errorMessage);
      isValid = false;
    } else {
      setNewPasswordError("");
    }
    
    return isValid;
  };

  const validateConfirmPasswordField = () => {
    if (!confirmNewPassword) {
      setConfirmNewPasswordError("Please confirm your password");
      Alert.alert("Validation Error", "Please confirm your password");
      return false;
    }
    if (confirmNewPassword !== newPassword) {
      setConfirmNewPasswordError("Passwords do not match");
      Alert.alert("Validation Error", "Passwords do not match");
      return false;
    }
    setConfirmNewPasswordError("");
    return true;
  };

  const validatePhoneNumber = () => {
    if (!phoneNumber.trim()) {
      Alert.alert("Error", "Please enter your phone number");
      return false;
    }
    const cleanPhone = phoneNumber.replace(/\s/g, '');
    if (!/^(09|\+639)\d{9}$/.test(cleanPhone)) {
      Alert.alert("Error", "Please enter a valid Philippine mobile number (09xxxxxxxxx)");
      return false;
    }
    return true;
  };

  // ============ PASSWORD STRENGTH VALIDATION ============
  const validatePasswordStrength = (password) => {
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
    setPasswordChecks(checks);
    
    const strength = Object.values(checks).filter(Boolean).length;
    setPasswordStrength(strength);
    return checks;
  };

  // ============ FORGOT PASSWORD FUNCTIONS ============
  const handleForgotPassword = () => {
    setShowForgotPassword(true);
    setResetStep(1);
    setResetEmail("");
    setResetEmailError("");
    setResetOtp("");
    setResetOtpError("");
    setNewPassword("");
    setNewPasswordError("");
    setConfirmNewPassword("");
    setConfirmNewPasswordError("");
    setResetTimer(60);
    setCanResendReset(false);
    setPasswordStrength(0);
    setPasswordChecks({
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    });
  };

  const handleCloseForgotPassword = () => {
    setShowForgotPassword(false);
    setResetStep(1);
    setResetEmail("");
    setResetEmailError("");
    setResetOtp("");
    setResetOtpError("");
    setNewPassword("");
    setNewPasswordError("");
    setConfirmNewPassword("");
    setConfirmNewPasswordError("");
  };

  const handleSendResetOtp = async () => {
    // Validate email field with popup
    if (!validateResetEmailField()) return;
    
    setIsLoading(true);
    try {
      // Check if email exists in system
      const emailExists = await ApiService.checkEmailExists(resetEmail);
      
      if (!emailExists) {
        Alert.alert(
          "Email Not Found",
          "No account found with this email address. Would you like to register?",
          [
            { text: "Cancel", style: "cancel" },
            { 
              text: "Register", 
              onPress: () => {
                setShowForgotPassword(false);
                navigation.navigate("Register");
              } 
            }
          ]
        );
        setIsLoading(false);
        return;
      }
      
      // Request password reset OTP
      const response = await ApiService.requestPasswordReset(resetEmail);
      
      if (response.success) {
        setResetStep(2);
        setResetToken(response.resetToken);
        setResetTimer(60);
        setCanResendReset(false);
        Alert.alert(
          "✅ Reset Code Sent",
          `A 6-digit verification code has been sent to ${resetEmail}. Please check your email.`,
          [{ text: "OK" }]
        );
      } else {
        Alert.alert("Error", response.message || "Failed to send reset code");
      }
    } catch (error) {
      console.error("Password reset request error:", error);
      Alert.alert("Error", "Failed to send reset code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyResetOtp = async () => {
    // Validate OTP field with popup
    if (!validateResetOtpField()) return;

    setIsLoading(true);
    try {
      const response = await ApiService.verifyPasswordResetOtp(resetEmail, resetOtp, resetToken);
      
      if (response.success) {
        setResetStep(3);
        Alert.alert("✅ Code Verified", "Please enter your new password.");
      } else {
        setResetOtpError("Invalid verification code");
        Alert.alert("Error", response.message || "Invalid verification code. Please try again.");
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      setResetOtpError("Verification failed");
      Alert.alert("Error", "Verification failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendResetOtp = async () => {
    if (canResendReset) {
      setResetTimer(60);
      setCanResendReset(false);
      setResetOtp("");
      setResetOtpError("");
      await handleSendResetOtp();
    } else {
      Alert.alert("Please Wait", `Please wait ${resetTimer} seconds before resending.`);
    }
  };

  const handleResetPassword = async () => {
    // Validate password fields with popup
    const isPasswordValid = validateNewPasswordField();
    const isConfirmValid = validateConfirmPasswordField();
    
    if (!isPasswordValid || !isConfirmValid) return;
    
    setIsLoading(true);
    try {
      const response = await ApiService.resetPassword(resetEmail, newPassword, resetToken);
      
      if (response.success) {
        Alert.alert(
          "✅ Password Reset Successful",
          "Your password has been changed successfully. Please login with your new password.",
          [
            {
              text: "Go to Login",
              onPress: () => {
                setShowForgotPassword(false);
                setResetStep(1);
                setEmail(resetEmail);
                setPassword("");
                Alert.alert(
                  "Login with New Password",
                  "Please use your new password to sign in.",
                  [{ text: "OK" }]
                );
              }
            }
          ]
        );
      } else {
        Alert.alert("Error", response.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Password reset error:", error);
      Alert.alert("Error", "Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ============ PASSWORD STRENGTH UI ============
  const getPasswordStrengthColor = () => {
    const colors = ['#E5E7EB', '#EF4444', '#F59E0B', '#10B981', '#059669', '#0A3D91'];
    return colors[passwordStrength] || colors[0];
  };

  const getPasswordStrengthText = () => {
    const texts = ['Enter password', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    return texts[passwordStrength] || texts[0];
  };

  // ============ OTP FUNCTIONS ============
  const requestOtp = async (method = 'sms') => {
    if (!validatePhoneNumber()) return;
    
    setIsLoading(true);
    try {
      const cleanPhone = phoneNumber.replace(/\s/g, '');
      const response = await ApiService.requestOtp(cleanPhone, method);
      
      if (response.success) {
        setOtpMethod(method);
        setOtpSent(true);
        setShowOtpModal(true);
        setOtpTimer(60);
        setCanResend(false);
        setTempToken(response.tempToken);
        Alert.alert(
          "✅ OTP Sent",
          `A 6-digit verification code has been sent to your phone via ${method === 'sms' ? 'SMS' : 'voice call'}.`,
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      console.error("OTP request error:", error);
      Alert.alert("Error", "Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!otpCode || otpCode.length !== 6) {
      Alert.alert("Error", "Please enter a valid 6-digit OTP code");
      return;
    }

    setIsLoading(true);
    try {
      const response = await ApiService.verifyOtp(phoneNumber, otpCode, tempToken);
      
      if (response.success) {
        setOtpVerified(true);
        setShowOtpModal(false);
        await completeLogin();
      } else {
        Alert.alert("Error", "Invalid OTP code. Please try again.");
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      Alert.alert("Error", "OTP verification failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = () => {
    if (canResend) {
      setOtpTimer(60);
      setCanResend(false);
      requestOtp(otpMethod);
    } else {
      Alert.alert("Please Wait", `Please wait ${otpTimer} seconds before resending.`);
    }
  };

  const completeLogin = async () => {
    try {
      const response = await ApiService.login(email, password);
      await AsyncStorage.removeItem('isNewRegistration');
      
      if (rememberMe) {
        await AsyncStorage.setItem('trustedDevice', 'true');
      }
      
      const route = getInitialRoute(response.user);
      navigation.reset({
        index: 0,
        routes: [{ name: route }],
      });
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  // ============ LOGIN HANDLER ============
  const handleLogin = async () => {
    if (!validateForm()) return;
    if (!apiConnected) {
      Alert.alert(
        "Connection Error",
        "Cannot connect to server. Please start the backend.",
        [{ text: "Retry", onPress: checkAuthAndConnection }]
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await ApiService.verifyCredentials(email, password);
      
      if (response.requires2FA) {
        setUserData(response.user);
        setShowPhoneInput(true);
      } else {
        const loginResponse = await ApiService.login(email, password);
        await AsyncStorage.removeItem('isNewRegistration');
        const route = getInitialRoute(loginResponse.user);
        navigation.reset({
          index: 0,
          routes: [{ name: route }],
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      let errorMessage = "Invalid email or password.";
      if (error.message.includes("Network request failed")) {
        errorMessage = "Cannot connect to server.";
      }
      Alert.alert("Login Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getInitialRoute = (user) => {
    switch(user.role) {
      case 'security': return "SecurityDashboard";
      case 'admin': return "AdminDashboard";
      default: return "UserDashboard";
    }
  };

  // ============ FORMAT PHONE NUMBER ============
  const formatPhoneNumber = (text) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('63')) {
      setPhoneNumber('+' + cleaned);
    } else if (cleaned.startsWith('0')) {
      setPhoneNumber(cleaned);
    } else {
      setPhoneNumber(cleaned);
    }
  };

  // ============ SPLASH SCREEN ============
  if (isCheckingAuth) {
    return (
      <View style={loginStyles.splashContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={loginStyles.splashText}>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={loginStyles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
      
      <ScrollView 
        contentContainerStyle={loginStyles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={loginStyles.header}>
          <View style={loginStyles.headerContent}>
            <View style={loginStyles.iconContainer}>
              <Ionicons name="shield-checkmark" size={48} color="#FFFFFF" />
            </View>
            <Text style={loginStyles.appName}>
              Sapphire International{'\n'}Aviation Academy
            </Text>
            <Text style={loginStyles.appSubtitle}>Secure Access Control System</Text>
            
            {/* API Status Badge */}
            <View style={[
              loginStyles.statusBadge,
              { backgroundColor: apiConnected ? '#10B981' : '#EF4444' }
            ]}>
              <View style={loginStyles.statusDot} />
              <Text style={loginStyles.statusText}>
                {apiConnected ? '● SYSTEM ONLINE' : '● SERVER OFFLINE'}
              </Text>
            </View>
          </View>
        </View>

        {/* Login Card */}
        <View style={loginStyles.card}>
          <Text style={loginStyles.welcomeTitle}>Welcome Back</Text>
          <Text style={loginStyles.welcomeSubtitle}>
            {showPhoneInput ? 'Verify Your Identity' : 'Sign in to your account'}
          </Text>

          {!showPhoneInput ? (
            // STANDARD LOGIN FORM
            <>
              {/* Email Input */}
              <View style={loginStyles.inputBox}>
                <Text style={loginStyles.label}>Email</Text>
                <View style={[
                  loginStyles.inputContainer,
                  errors.email && loginStyles.inputError
                ]}>
                  <Ionicons name="mail-outline" size={20} color="#6B7280" />
                  <TextInput
                    style={loginStyles.input}
                    placeholder="your.email@sapphire.edu"
                    placeholderTextColor="#9CA3AF"
                    value={email}
                    onChangeText={setEmail}
                    onBlur={() => validateForm()}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isLoading}
                  />
                </View>
                {errors.email && (
                  <Text style={loginStyles.errorText}>{errors.email}</Text>
                )}
              </View>

              {/* Password Input */}
              <View style={loginStyles.inputBox}>
                <Text style={loginStyles.label}>Password</Text>
                <View style={[
                  loginStyles.inputContainer,
                  errors.password && loginStyles.inputError
                ]}>
                  <Ionicons name="lock-closed-outline" size={20} color="#6B7280" />
                  <TextInput
                    style={loginStyles.input}
                    placeholder="Enter your password"
                    placeholderTextColor="#9CA3AF"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    editable={!isLoading}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons 
                      name={showPassword ? "eye-off-outline" : "eye-outline"} 
                      size={20} 
                      color="#6B7280" 
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <Text style={loginStyles.errorText}>{errors.password}</Text>
                )}
              </View>

              {/* Remember Me & Forgot Password */}
              <View style={loginStyles.row}>
                <TouchableOpacity 
                  style={loginStyles.rememberBox}
                  onPress={() => setRememberMe(!rememberMe)}
                >
                  <View style={[
                    loginStyles.checkbox,
                    rememberMe && loginStyles.checkboxChecked
                  ]}>
                    {rememberMe && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                  </View>
                  <Text style={loginStyles.rememberText}>Remember me</Text>
                </TouchableOpacity>
                
                <TouchableOpacity onPress={handleForgotPassword}>
                  <Text style={loginStyles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>

              {/* Login Button */}
              <TouchableOpacity
                style={[
                  loginStyles.loginButton,
                  (!apiConnected || isLoading) && loginStyles.buttonDisabled
                ]}
                onPress={handleLogin}
                disabled={!apiConnected || isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={loginStyles.loginButtonText}>
                    {apiConnected ? 'SIGN IN' : 'SERVER OFFLINE'}
                  </Text>
                )}
              </TouchableOpacity>

              {/* 2FA Info */}
              <View style={loginStyles.twoFactorInfo}>
                <Ionicons name="shield-checkmark-outline" size={16} color="#0A3D91" />
                <Text style={loginStyles.twoFactorText}>
                  Secure login with 2-factor authentication
                </Text>
              </View>
            </>
          ) : (
            // PHONE VERIFICATION FORM
            <>
              <View style={loginStyles.verificationHeader}>
                <Ionicons name="shield-checkmark" size={48} color="#0A3D91" />
                <Text style={loginStyles.verificationTitle}>Two-Factor Authentication</Text>
                <Text style={loginStyles.verificationSubtitle}>
                  For your security, please verify your identity
                </Text>
              </View>

              {/* Phone Number Input */}
              <View style={loginStyles.inputBox}>
                <Text style={loginStyles.label}>Mobile Number</Text>
                <View style={loginStyles.inputContainer}>
                  <Ionicons name="call-outline" size={20} color="#6B7280" />
                  <TextInput
                    style={loginStyles.input}
                    placeholder="09123456789"
                    placeholderTextColor="#9CA3AF"
                    value={phoneNumber}
                    onChangeText={formatPhoneNumber}
                    keyboardType="phone-pad"
                    maxLength={13}
                    editable={!isLoading}
                  />
                </View>
                <Text style={loginStyles.helperText}>
                  Enter your registered mobile number
                </Text>
              </View>

              {/* OTP Method Selection */}
              <View style={loginStyles.methodContainer}>
                <Text style={loginStyles.methodLabel}>Receive code via:</Text>
                <View style={loginStyles.methodButtons}>
                  <TouchableOpacity
                    style={[
                      loginStyles.methodButton,
                      otpMethod === 'sms' && loginStyles.methodButtonActive
                    ]}
                    onPress={() => setOtpMethod('sms')}
                  >
                    <Ionicons 
                      name="chatbubble-outline" 
                      size={20} 
                      color={otpMethod === 'sms' ? '#FFFFFF' : '#6B7280'} 
                    />
                    <Text style={[
                      loginStyles.methodButtonText,
                      otpMethod === 'sms' && loginStyles.methodButtonTextActive
                    ]}>SMS</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      loginStyles.methodButton,
                      otpMethod === 'call' && loginStyles.methodButtonActive
                    ]}
                    onPress={() => setOtpMethod('call')}
                  >
                    <Ionicons 
                      name="call-outline" 
                      size={20} 
                      color={otpMethod === 'call' ? '#FFFFFF' : '#6B7280'} 
                    />
                    <Text style={[
                      loginStyles.methodButtonText,
                      otpMethod === 'call' && loginStyles.methodButtonTextActive
                    ]}>Voice Call</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Send OTP Button */}
              <TouchableOpacity
                style={[
                  loginStyles.otpButton,
                  isLoading && loginStyles.buttonDisabled
                ]}
                onPress={() => requestOtp(otpMethod)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="send-outline" size={20} color="#FFFFFF" />
                    <Text style={loginStyles.otpButtonText}>Send Verification Code</Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Back to Login */}
              <TouchableOpacity
                style={loginStyles.backLink}
                onPress={() => setShowPhoneInput(false)}
              >
                <Ionicons name="arrow-back" size={16} color="#6B7280" />
                <Text style={loginStyles.backLinkText}>Back to Login</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Sign Up Link */}
          {!showPhoneInput && !showForgotPassword && (
            <View style={loginStyles.signupBox}>
              <Text style={loginStyles.signupText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={loginStyles.signupLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Server Info - Only when offline */}
          {!apiConnected && (
            <View style={loginStyles.infoBox}>
              <Ionicons name="information-circle" size={20} color="#6B7280" />
              <Text style={loginStyles.infoText}>
                Backend: cd backend && npm run dev
              </Text>
            </View>
          )}
        </View>

        {/* Date/Time Footer */}
        <View style={loginStyles.footer}>
          <Text style={loginStyles.footerText}>
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date().toLocaleDateString()}
          </Text>
          <Text style={loginStyles.footerText}>27°C • Mostly cloudy</Text>
        </View>
      </ScrollView>

      {/* OTP MODAL */}
      <Modal
        visible={showOtpModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOtpModal(false)}
      >
        <View style={loginStyles.modalOverlay}>
          <View style={loginStyles.modalContent}>
            <View style={loginStyles.modalHeader}>
              <Ionicons name="shield-checkmark" size={32} color="#0A3D91" />
              <Text style={loginStyles.modalTitle}>Verify OTP</Text>
              <TouchableOpacity onPress={() => setShowOtpModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={loginStyles.modalSubtitle}>
              Enter the 6-digit code sent to
            </Text>
            <Text style={loginStyles.modalPhone}>
              {phoneNumber}
            </Text>

            <View style={loginStyles.otpInputContainer}>
              <TextInput
                style={loginStyles.otpInput}
                placeholder="000000"
                placeholderTextColor="#9CA3AF"
                value={otpCode}
                onChangeText={setOtpCode}
                keyboardType="numeric"
                maxLength={6}
                autoFocus={true}
              />
            </View>

            <View style={loginStyles.timerContainer}>
              <Ionicons name="time-outline" size={16} color="#6B7280" />
              <Text style={loginStyles.timerText}>
                {canResend ? 'Code expired' : `Resend in ${otpTimer}s`}
              </Text>
            </View>

            <View style={loginStyles.otpButtons}>
              <TouchableOpacity
                style={[
                  loginStyles.otpVerifyButton,
                  isLoading && loginStyles.buttonDisabled
                ]}
                onPress={verifyOtp}
                disabled={isLoading || otpCode.length !== 6}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={loginStyles.otpVerifyText}>Verify & Login</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  loginStyles.otpResendButton,
                  (!canResend || isLoading) && loginStyles.buttonDisabled
                ]}
                onPress={resendOtp}
                disabled={!canResend || isLoading}
              >
                <Text style={loginStyles.otpResendText}>Resend Code</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ============ FORGOT PASSWORD MODAL ============ */}
      <Modal
        visible={showForgotPassword}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseForgotPassword}
      >
        <View style={loginStyles.modalOverlay}>
          <View style={loginStyles.modalContent}>
            <View style={loginStyles.modalHeader}>
              <Ionicons name="lock-open-outline" size={32} color="#0A3D91" />
              <Text style={loginStyles.modalTitle}>
                {resetStep === 1 ? 'Reset Password' : 
                 resetStep === 2 ? 'Verify Code' : 
                 'Create New Password'}
              </Text>
              <TouchableOpacity onPress={handleCloseForgotPassword}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {resetStep === 1 && (
              // STEP 1: Enter Email
              <>
                <Text style={loginStyles.modalSubtitle}>
                  Enter your email address to receive a password reset code.
                </Text>

                <View style={loginStyles.inputBox}>
                  <Text style={loginStyles.label}>Email Address</Text>
                  <View style={[
                    loginStyles.inputContainer,
                    resetEmailError ? loginStyles.inputError : null
                  ]}>
                    <Ionicons name="mail-outline" size={20} color="#6B7280" />
                    <TextInput
                      style={loginStyles.input}
                      placeholder="your.email@sapphire.edu"
                      placeholderTextColor="#9CA3AF"
                      value={resetEmail}
                      onChangeText={(text) => {
                        setResetEmail(text);
                        setResetEmailError("");
                      }}
                      onBlur={validateResetEmailField}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!isLoading}
                    />
                  </View>
                  {resetEmailError ? (
                    <Text style={loginStyles.errorText}>{resetEmailError}</Text>
                  ) : (
                    <Text style={loginStyles.helperText}>
                      We'll send a verification code to this email
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  style={[
                    loginStyles.otpButton,
                    isLoading && loginStyles.buttonDisabled
                  ]}
                  onPress={handleSendResetOtp}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="send-outline" size={20} color="#FFFFFF" />
                      <Text style={loginStyles.otpButtonText}>Send Reset Code</Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}

            {resetStep === 2 && (
              // STEP 2: Enter OTP
              <>
                <Text style={loginStyles.modalSubtitle}>
                  Enter the 6-digit verification code sent to
                </Text>
                <Text style={loginStyles.modalPhone}>
                  {resetEmail}
                </Text>

                <View style={loginStyles.inputBox}>
                  <View style={[
                    loginStyles.inputContainer,
                    resetOtpError ? loginStyles.inputError : null
                  ]}>
                    <Ionicons name="key-outline" size={20} color="#6B7280" />
                    <TextInput
                      style={loginStyles.input}
                      placeholder="000000"
                      placeholderTextColor="#9CA3AF"
                      value={resetOtp}
                      onChangeText={(text) => {
                        setResetOtp(text);
                        setResetOtpError("");
                      }}
                      onBlur={validateResetOtpField}
                      keyboardType="numeric"
                      maxLength={6}
                      autoFocus={true}
                      editable={!isLoading}
                    />
                  </View>
                  {resetOtpError && (
                    <Text style={loginStyles.errorText}>{resetOtpError}</Text>
                  )}
                </View>

                <View style={loginStyles.timerContainer}>
                  <Ionicons name="time-outline" size={16} color="#6B7280" />
                  <Text style={loginStyles.timerText}>
                    {canResendReset ? 'Code expired' : `Resend in ${resetTimer}s`}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    loginStyles.otpVerifyButton,
                    isLoading && loginStyles.buttonDisabled
                  ]}
                  onPress={handleVerifyResetOtp}
                  disabled={isLoading || resetOtp.length !== 6}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={loginStyles.otpVerifyText}>Verify Code</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    loginStyles.otpResendButton,
                    (!canResendReset || isLoading) && loginStyles.buttonDisabled,
                    { marginTop: 12 }
                  ]}
                  onPress={handleResendResetOtp}
                  disabled={!canResendReset || isLoading}
                >
                  <Text style={loginStyles.otpResendText}>Resend Code</Text>
                </TouchableOpacity>
              </>
            )}

            {resetStep === 3 && (
              // STEP 3: New Password
              <>
                <Text style={loginStyles.modalSubtitle}>
                  Create a strong password for your account.
                </Text>

                {/* Password Requirements */}
                <View style={loginStyles.passwordRequirements}>
                  <Text style={loginStyles.requirementsTitle}>Password must contain:</Text>
                  <View style={loginStyles.requirementItem}>
                    <Ionicons 
                      name={passwordChecks.length ? "checkmark-circle" : "ellipse-outline"} 
                      size={16} 
                      color={passwordChecks.length ? "#10B981" : "#9CA3AF"} 
                    />
                    <Text style={[loginStyles.requirementText, passwordChecks.length && loginStyles.requirementMet]}>
                      At least 8 characters
                    </Text>
                  </View>
                  <View style={loginStyles.requirementItem}>
                    <Ionicons 
                      name={passwordChecks.uppercase ? "checkmark-circle" : "ellipse-outline"} 
                      size={16} 
                      color={passwordChecks.uppercase ? "#10B981" : "#9CA3AF"} 
                    />
                    <Text style={[loginStyles.requirementText, passwordChecks.uppercase && loginStyles.requirementMet]}>
                      One uppercase letter
                    </Text>
                  </View>
                  <View style={loginStyles.requirementItem}>
                    <Ionicons 
                      name={passwordChecks.lowercase ? "checkmark-circle" : "ellipse-outline"} 
                      size={16} 
                      color={passwordChecks.lowercase ? "#10B981" : "#9CA3AF"} 
                    />
                    <Text style={[loginStyles.requirementText, passwordChecks.lowercase && loginStyles.requirementMet]}>
                      One lowercase letter
                    </Text>
                  </View>
                  <View style={loginStyles.requirementItem}>
                    <Ionicons 
                      name={passwordChecks.number ? "checkmark-circle" : "ellipse-outline"} 
                      size={16} 
                      color={passwordChecks.number ? "#10B981" : "#9CA3AF"} 
                    />
                    <Text style={[loginStyles.requirementText, passwordChecks.number && loginStyles.requirementMet]}>
                      One number
                    </Text>
                  </View>
                  <View style={loginStyles.requirementItem}>
                    <Ionicons 
                      name={passwordChecks.special ? "checkmark-circle" : "ellipse-outline"} 
                      size={16} 
                      color={passwordChecks.special ? "#10B981" : "#9CA3AF"} 
                    />
                    <Text style={[loginStyles.requirementText, passwordChecks.special && loginStyles.requirementMet]}>
                      One special character
                    </Text>
                  </View>
                </View>

                {/* New Password Input */}
                <View style={loginStyles.inputBox}>
                  <Text style={loginStyles.label}>New Password</Text>
                  <View style={[
                    loginStyles.inputContainer,
                    newPasswordError ? loginStyles.inputError : null
                  ]}>
                    <Ionicons name="lock-closed-outline" size={20} color="#6B7280" />
                    <TextInput
                      style={loginStyles.input}
                      placeholder="Enter new password"
                      placeholderTextColor="#9CA3AF"
                      value={newPassword}
                      onChangeText={(text) => {
                        setNewPassword(text);
                        setNewPasswordError("");
                        validatePasswordStrength(text);
                      }}
                      onBlur={validateNewPasswordField}
                      secureTextEntry={!showNewPassword}
                      editable={!isLoading}
                    />
                    <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                      <Ionicons 
                        name={showNewPassword ? "eye-off-outline" : "eye-outline"} 
                        size={20} 
                        color="#6B7280" 
                      />
                    </TouchableOpacity>
                  </View>
                  {newPasswordError ? (
                    <Text style={loginStyles.errorText}>{newPasswordError}</Text>
                  ) : (
                    newPassword.length > 0 && (
                      <View style={loginStyles.passwordStrengthContainer}>
                        <View style={loginStyles.passwordStrengthBar}>
                          {[1, 2, 3, 4, 5].map((level) => (
                            <View
                              key={level}
                              style={[
                                loginStyles.passwordStrengthSegment,
                                { backgroundColor: level <= passwordStrength ? getPasswordStrengthColor() : '#E5E7EB' }
                              ]}
                            />
                          ))}
                        </View>
                        <Text style={[loginStyles.passwordStrengthText, { color: getPasswordStrengthColor() }]}>
                          {getPasswordStrengthText()}
                        </Text>
                      </View>
                    )
                  )}
                </View>

                {/* Confirm Password Input */}
                <View style={loginStyles.inputBox}>
                  <Text style={loginStyles.label}>Confirm Password</Text>
                  <View style={[
                    loginStyles.inputContainer,
                    confirmNewPasswordError ? loginStyles.inputError : null
                  ]}>
                    <Ionicons name="lock-closed-outline" size={20} color="#6B7280" />
                    <TextInput
                      style={loginStyles.input}
                      placeholder="Confirm new password"
                      placeholderTextColor="#9CA3AF"
                      value={confirmNewPassword}
                      onChangeText={(text) => {
                        setConfirmNewPassword(text);
                        setConfirmNewPasswordError("");
                      }}
                      onBlur={validateConfirmPasswordField}
                      secureTextEntry={!showConfirmNewPassword}
                      editable={!isLoading}
                    />
                    <TouchableOpacity onPress={() => setShowConfirmNewPassword(!showConfirmNewPassword)}>
                      <Ionicons 
                        name={showConfirmNewPassword ? "eye-off-outline" : "eye-outline"} 
                        size={20} 
                        color="#6B7280" 
                      />
                    </TouchableOpacity>
                  </View>
                  {confirmNewPasswordError && (
                    <Text style={loginStyles.errorText}>{confirmNewPasswordError}</Text>
                  )}
                </View>

                {/* Password Match Indicator */}
                {newPassword && confirmNewPassword && !newPasswordError && !confirmNewPasswordError && (
                  <View style={loginStyles.passwordMatchContainer}>
                    <Ionicons 
                      name={newPassword === confirmNewPassword ? "checkmark-circle" : "close-circle"} 
                      size={16} 
                      color={newPassword === confirmNewPassword ? "#10B981" : "#EF4444"} 
                    />
                    <Text style={[
                      loginStyles.passwordMatchText,
                      { color: newPassword === confirmNewPassword ? "#10B981" : "#EF4444" }
                    ]}>
                      {newPassword === confirmNewPassword ? "Passwords match" : "Passwords do not match"}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={[
                    loginStyles.otpVerifyButton,
                    isLoading && loginStyles.buttonDisabled
                  ]}
                  onPress={handleResetPassword}
                  disabled={isLoading || !newPassword || !confirmNewPassword || newPassword !== confirmNewPassword}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={loginStyles.otpVerifyText}>Reset Password</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={loginStyles.backLink}
              onPress={() => {
                if (resetStep === 1) {
                  handleCloseForgotPassword();
                } else {
                  setResetStep(resetStep - 1);  
                }
              }}
            >
              <Ionicons name="arrow-back" size={16} color="#6B7280" />
              <Text style={loginStyles.backLinkText}>
                {resetStep === 1 ? 'Back to Login' : 'Back'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}