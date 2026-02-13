import { StyleSheet, Platform, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  // ============ LAYOUT ============
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  // ============ SPLASH / LOADING ============
  splashContainer: {
    flex: 1,
    backgroundColor: "#0A3D91",
    justifyContent: "center",
    alignItems: "center",
  },
  splashText: {
    marginTop: 12,
    color: "#FFFFFF",
    fontSize: 14,
    opacity: 0.9,
  },

  // ============ HEADER ============
  header: {
    backgroundColor: "#0A3D91",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 22,
  },
  headerContent: {
    alignItems: "center",
  },
  iconContainer: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: "rgba(255,255,255,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  appName: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 26,
  },
  appSubtitle: {
    marginTop: 6,
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },

  // ============ API STATUS BADGE ============
  statusBadge: {
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.95)",
    marginRight: 8,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.4,
  },

  // ============ CARDS ============
  card: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 12,
    marginVertical: 10,
    marginHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: { elevation: 3 },
      web: { boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)" },
    }),
  },

  // ============ WELCOME TITLES ============
  welcomeTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
  },
  welcomeSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 18,
  },

  // ============ INPUTS ============
  inputBox: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
    padding: 0,
  },
  inputError: {
    borderColor: "#EF4444",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 6,
    fontWeight: "600",
  },
  helperText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
    marginLeft: 4,
  },

  // ============ OPTIONS ROW ============
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 14,
  },
  rememberBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  rememberText: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "600",
  },
  forgotText: {
    color: "#0A3D91",
    fontSize: 13,
    fontWeight: "800",
  },

  // ============ CHECKBOX ============
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: "#0A3D91",
    borderColor: "#0A3D91",
  },

  // ============ LOGIN BUTTON ============
  loginButton: {
    backgroundColor: "#0A3D91",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 6,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  buttonDisabled: {
    backgroundColor: "#9CA3AF",
  },

  // ============ SIGN UP ============
  signupBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  signupText: {
    color: "#6B7280",
    fontSize: 13,
    fontWeight: "600",
  },
  signupLink: {
    color: "#0A3D91",
    fontSize: 13,
    fontWeight: "900",
  },

  // ============ INFO BOX (OFFLINE) ============
  infoBox: {
    marginTop: 14,
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#F3F4F6",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoText: {
    color: "#4B5563",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },

  // ============ FOOTER ============
  footer: {
    alignItems: "center",
    paddingVertical: 14,
  },
  footerText: {
    color: "#6B7280",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },

  // ============ 2FA / OTP STYLES ============
  twoFactorInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 8,
    paddingVertical: 8,
    backgroundColor: "#F0F9FF",
    borderRadius: 8,
  },
  twoFactorText: {
    fontSize: 12,
    color: "#0A3D91",
    marginLeft: 6,
    fontWeight: "500",
  },
  verificationHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  verificationTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginTop: 12,
    marginBottom: 6,
  },
  verificationSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  methodContainer: {
    marginBottom: 20,
  },
  methodLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  methodButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  methodButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  methodButtonActive: {
    backgroundColor: "#0A3D91",
    borderColor: "#0A3D91",
  },
  methodButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    marginLeft: 6,
  },
  methodButtonTextActive: {
    color: "#FFFFFF",
  },
  otpButton: {
    backgroundColor: "#0A3D91",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  otpButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 8,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  backLinkText: {
    fontSize: 14,
    color: "#6B7280",
    marginLeft: 6,
    fontWeight: "500",
  },

  // ============ OTP MODAL STYLES ============
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  modalPhone: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0A3D91",
    marginBottom: 24,
  },
  otpInputContainer: {
    width: "100%",
    marginBottom: 16,
  },
  otpInput: {
    width: "100%",
    height: 56,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 24,
    fontWeight: "600",
    color: "#111827",
    textAlign: "center",
    letterSpacing: 8,
    backgroundColor: "#F9FAFB",
  },
  timerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  timerText: {
    fontSize: 14,
    color: "#6B7280",
    marginLeft: 6,
  },
  otpButtons: {
    width: "100%",
  },
  otpVerifyButton: {
    backgroundColor: "#0A3D91",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  otpVerifyText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  otpResendButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  otpResendText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "600",
  },

  // ============ LEGACY STYLES (Keep for compatibility) ============
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
  headerSubtitle: {
    color: "#fff",
    fontSize: 14,
    opacity: 0.9,
    marginTop: 5,
  },

  // ============ PASSWORD REQUIREMENTS ============
passwordRequirements: {
  backgroundColor: "#F9FAFB",
  padding: 16,
  borderRadius: 12,
  marginBottom: 16,
  borderWidth: 1,
  borderColor: "#E5E7EB",
},

requirementsTitle: {
  fontSize: 14,
  fontWeight: "600",
  color: "#374151",
  marginBottom: 12,
},

requirementItem: {
  flexDirection: "row",
  alignItems: "center",
  marginBottom: 8,
},

requirementText: {
  fontSize: 13,
  color: "#6B7280",
  marginLeft: 8,
},

requirementMet: {
  color: "#10B981",
  textDecorationLine: "line-through",
},

passwordStrengthContainer: {
  marginTop: 8,
  marginBottom: 16,
},

passwordStrengthBar: {
  flexDirection: "row",
  height: 4,
  backgroundColor: "#E5E7EB",
  borderRadius: 2,
  overflow: "hidden",
},

passwordStrengthSegment: {
  flex: 1,
  marginHorizontal: 1,
},

passwordStrengthText: {
  fontSize: 12,
  fontWeight: "600",
  marginTop: 4,
  textAlign: "right",
},

passwordMatchContainer: {
  flexDirection: "row",
  alignItems: "center",
  marginTop: 8,
  marginBottom: 16,
},

passwordMatchText: {
  fontSize: 13,
  fontWeight: "500",
  marginLeft: 8,
},
});