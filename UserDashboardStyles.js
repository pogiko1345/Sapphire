import { StyleSheet, Platform, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  // ============ LOADING ============
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "500",
  },

  // ============ HEADER ============
  header: {
    backgroundColor: "#0A3D91",
    paddingTop: Platform.OS === "ios" ? 20 : 16,
    paddingBottom: 32,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  
  greeting: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    marginBottom: 4,
  },
  
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  
  userName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginRight: 10,
  },
  
  roleBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  
  roleText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  
  profileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  
  avatarInitials: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0A3D91",
  },

  // ============ NFC CARD ============
  nfcCard: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    backdropFilter: "blur(10px)",
  },
  
  nfcCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  
  nfcIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  
  nfcStatus: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 6,
  },
  
  statusText: {
    color: "#10B981",
    fontSize: 12,
    fontWeight: "600",
  },
  
  nfcCardNumber: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    letterSpacing: 2,
    marginBottom: 16,
  },
  
  nfcCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  
  nfcLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.6)",
    marginBottom: 4,
  },
  
  nfcValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  // ============ STATS ============
  statsContainer: {
    paddingHorizontal: 20,
    marginTop: -20,
    marginBottom: 24,
  },
  
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  
  statCard: {
    width: (width - 48) / 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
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
  
  statCardBlue: {
    borderLeftWidth: 4,
    borderLeftColor: "#0A3D91",
  },
  
  statCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: "#059669",
  },
  
  statCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: "#DC2626",
  },
  
  statCardPurple: {
    borderLeftWidth: 4,
    borderLeftColor: "#7C3AED",
  },
  
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 2,
  },
  
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },

  // ============ QUICK ACTIONS ============
  quickActionsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  
  sectionLink: {
    fontSize: 14,
    color: "#0A3D91",
    fontWeight: "600",
  },
  
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  
  actionCard: {
    width: (width - 48) / 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 12,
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
  
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  
  actionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  
  actionSubtitle: {
    fontSize: 12,
    color: "#6B7280",
  },

  // ============ RECENT ACTIVITY ============
  recentActivitySection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  
  activityList: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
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
  
  activityItem: {
    flexDirection: "row",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  
  activityContent: {
    flex: 1,
  },
  
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  
  activityLocation: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  
  activityStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  
  activityStatusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  
  activityMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  
  activityTime: {
    fontSize: 12,
    color: "#9CA3AF",
    marginLeft: 4,
  },
  
  activityType: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  
  emptyState: {
    alignItems: "center",
    padding: 32,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
  },
  
  emptyStateText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 12,
  },

  // ============ ACCOUNT INFO ============
  infoSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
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
  
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  
  infoLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  
  infoLabel: {
    fontSize: 14,
    color: "#6B7280",
    marginLeft: 8,
  },
  
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  // ============ HELP SECTION ============
  helpSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  
  helpContent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F6FC",
    borderRadius: 20,
    padding: 16,
  },
  
  helpIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  
  helpTextContainer: {
    flex: 1,
  },
  
  helpTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  
  helpSubtitle: {
    fontSize: 12,
    color: "#6B7280",
  },
  
  helpButton: {
    backgroundColor: "#0A3D91",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  
  helpButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  // ============ MODAL ============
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
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 24,
      },
      android: {
        elevation: 16,
      },
    }),
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    flex: 1,
    marginLeft: 12,
  },

  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },

  modalSubtitle: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  // ============ CONTACT OPTIONS ============
  contactOptions: {
    marginBottom: 20,
  },

  contactOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: "#F9FAFB",
  },

  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },

  contactInfo: {
    flex: 1,
  },

  contactTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },

  contactSubtitle: {
    fontSize: 13,
    color: "#6B7280",
  },

  modalCancelButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginTop: 8,
  },

  modalCancelText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
  },
});