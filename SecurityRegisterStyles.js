import { StyleSheet, Platform, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  // ============ CONTAINERS ============
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
  },
  
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: "#6B7280",
  },

  // ============ HEADER ============
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  
  headerContent: {
    flex: 1,
    marginLeft: 16,
  },
  
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
  },

  // ============ SECURITY NOTICE ============
  securityNotice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF1F0",
    marginHorizontal: 20,
    marginTop: -20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  
  securityText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    marginLeft: 8,
  },

  // ============ CARDS ============
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginLeft: 8,
  },

  // ============ INPUTS ============
  inputWrapper: {
    marginBottom: 16,
  },
  
  rowInputs: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
    marginLeft: 4,
  },
  
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    ...Platform.select({
      ios: {
        paddingVertical: 12,
      },
      android: {
        paddingVertical: 8,
      },
    }),
  },
  
  inputFocused: {
    borderColor: "#DC2626",
    backgroundColor: "#FFFFFF",
  },
  
  inputError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  
  inputIcon: {
    marginRight: 8,
  },
  
  input: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
    paddingVertical: 0,
  },
  
  helperText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
    marginLeft: 4,
  },
  
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
    marginLeft: 4,
    fontWeight: "500",
  },
  
  successText: {
    fontSize: 12,
    color: "#10B981",
    marginTop: 4,
    marginLeft: 4,
    fontWeight: "500",
  },

  // ============ SHIFT BUTTONS ============
  shiftContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  
  shiftButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  
  shiftButtonActive: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },
  
  shiftText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
    textTransform: "capitalize",
  },
  
  shiftTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  // ============ PASSWORD SECURITY ============
  securityRequirements: {
    backgroundColor: "#F9FAFB",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  
  securityRequirementsTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 4,
  },
  
  securitySubtext: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 12,
  },
  
  requirementList: {
    marginLeft: 4,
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

  // ============ CLEARANCE CARD ============
  clearanceCard: {
    backgroundColor: "#FFF1F0",
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  
  clearanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  
  clearanceTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#DC2626",
    marginLeft: 8,
  },
  
  clearanceText: {
    fontSize: 13,
    color: "#991B1B",
    marginBottom: 6,
    marginLeft: 4,
    lineHeight: 18,
  },

  // ============ TERMS ============
  termsContainer: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  
  checkboxChecked: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },
  
  termsText: {
    flex: 1,
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  
  termsLink: {
    color: "#DC2626",
    fontWeight: "700",
  },

  // ============ BUTTONS ============
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#DC2626",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  
  submitButtonDisabled: {
    backgroundColor: "#9CA3AF",
    shadowOpacity: 0.1,
  },
  
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },
  
  backButtonText: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    marginBottom: 20,
    paddingVertical: 12,
  },
  
  backButtonTextLabel: {
    fontSize: 14,
    color: "#6B7280",
    marginLeft: 6,
    fontWeight: "500",
  },

  // ============ MODAL ============
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "80%",
  },
  
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  
  modalBody: {
    maxHeight: 400,
  },
  
  modalText: {
    fontSize: 15,
    color: "#4B5563",
    lineHeight: 24,
  },
  
  modalButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});