import { StyleSheet, Platform, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export default StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  
  scrollView: {
    flex: 1,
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
    backgroundColor: "#0A3D91",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: "#0A3D91",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },

  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },

  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginTop: 4,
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

  profileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  profileInitials: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0A3D91",
  },

  headerInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 16,
    padding: 16,
  },

  infoItem: {
    flex: 1,
  },

  infoDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginHorizontal: 16,
  },

  infoLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
    fontWeight: "500",
  },

  infoValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
    marginTop: 2,
  },

  privilegeValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFD700",
    marginTop: 2,
  },

  // ============ STATS GRID ============
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: -12,
    marginBottom: 8,
  },

  statCard: {
    width: (width - 48) / 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.05)",
      },
    }),
  },

  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },

  statLabel: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },

  statSubtitle: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 4,
  },

  // ============ SECTIONS ============
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },

  halfSection: {
    width: "50%",
    paddingHorizontal: 8,
  },

  rowContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 8,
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
    color: "#1F2937",
  },

  sectionSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
    fontWeight: "400",
  },

  sectionLink: {
    fontSize: 14,
    color: "#0A3D91",
    fontWeight: "600",
  },

  // ============ ACTIONS SCROLL (Horizontal) ============
  actionsScroll: {
    marginBottom: 8,
  },

  horizontalActionCard: {
    width: 160,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginRight: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.05)",
        cursor: "pointer",
      },
    }),
  },

  // ============ ACTIONS GRID (Vertical) ============
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 8,
  },

  gridActionCard: {
    width: (width - 48) / 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.05)",
        cursor: "pointer",
      },
    }),
  },

  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  actionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 4,
    textAlign: "center",
  },

  actionDescription: {
    fontSize: 11,
    color: "#6B7280",
    textAlign: "center",
  },

  // ============ SYSTEM STATUS ============
  systemStatusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.05)",
      },
    }),
  },

  statusItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },

  statusText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },

  statusValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  // ============ QUICK STATS ============
  quickStatsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.05)",
      },
    }),
  },

  quickStatItem: {
    alignItems: "center",
    paddingVertical: 8,
  },

  quickStatDivider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 8,
  },

  quickStatLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },

  quickStatValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginTop: 2,
  },

  // ============ ACTIVITY LOG ============
  activityCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.05)",
      },
    }),
  },

  activityItem: {
    flexDirection: "row",
    alignItems: "center",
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

  activityText: {
    fontSize: 14,
    color: "#1F2937",
    fontWeight: "500",
    marginBottom: 4,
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

  // ============ INFO CARD ============
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.05)",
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

  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  // ============ LOGOUT BUTTON ============
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EF4444",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 30,
    ...Platform.select({
      ios: {
        shadowColor: "#EF4444",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: "0px 4px 12px rgba(239, 68, 68, 0.2)",
        cursor: "pointer",
      },
    }),
  },

  logoutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },

  // ============ VIEW ALL BUTTON ============
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "rgba(10, 61, 145, 0.08)",
  },

  // ============ MODAL STYLES ============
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
  padding: 20,
  width: "100%",
  maxWidth: 500,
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

modalCloseButton: {
  marginTop: 20,
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  backgroundColor: "#F3F4F6",
  borderWidth: 1,
  borderColor: "#E5E7EB",
},

modalCloseText: {
  fontSize: 16,
  fontWeight: "600",
  color: "#6B7280",
},

// ============ SEARCH ============
searchContainer: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#F9FAFB",
  borderWidth: 1,
  borderColor: "#E5E7EB",
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 8,
  marginBottom: 16,
},

searchInput: {
  flex: 1,
  fontSize: 15,
  color: "#111827",
  marginLeft: 8,
  paddingVertical: 4,
},

// ============ FILTER TABS ============
filterTabs: {
  flexDirection: "row",
  marginBottom: 20,
},

filterTab: {
  flex: 1,
  paddingVertical: 8,
  alignItems: "center",
  borderRadius: 8,
  marginHorizontal: 4,
  backgroundColor: "#F3F4F6",
},

filterTabActive: {
  backgroundColor: "#0A3D91",
},

filterTabText: {
  fontSize: 12,
  fontWeight: "600",
  color: "#6B7280",
},

filterTabTextActive: {
  color: "#FFFFFF",
},

// ============ USER ITEM ============
userItem: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 12,
  borderBottomWidth: 1,
  borderBottomColor: "#F3F4F6",
},

userInfo: {
  flexDirection: "row",
  alignItems: "center",
  flex: 1,
},

userAvatar: {
  width: 48,
  height: 48,
  borderRadius: 12,
  justifyContent: "center",
  alignItems: "center",
  marginRight: 12,
},

userInitials: {
  fontSize: 16,
  fontWeight: "700",
},

userDetails: {
  flex: 1,
},

userName: {
  fontSize: 15,
  fontWeight: "600",
  color: "#111827",
  marginBottom: 2,
},

userEmail: {
  fontSize: 12,
  color: "#6B7280",
  marginBottom: 4,
},

userMeta: {
  flexDirection: "row",
  alignItems: "center",
},

roleBadge: {
  paddingHorizontal: 8,
  paddingVertical: 2,
  borderRadius: 6,
  marginRight: 8,
},

roleBadgeText: {
  fontSize: 10,
  fontWeight: "700",
  textTransform: "uppercase",
},

statusBadge: {
  paddingHorizontal: 8,
  paddingVertical: 2,
  borderRadius: 6,
},

statusText: {
  fontSize: 10,
  fontWeight: "700",
  textTransform: "uppercase",
},

userActions: {
  flexDirection: "row",
},

actionButton: {
  width: 36,
  height: 36,
  borderRadius: 10,
  backgroundColor: "#F3F4F6",
  justifyContent: "center",
  alignItems: "center",
  marginLeft: 8,
},

deleteButton: {
  backgroundColor: "#FEE2E2",
},

// ============ LOG ITEM ============
logItem: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 12,
  borderBottomWidth: 1,
  borderBottomColor: "#F3F4F6",
},

logInfo: {
  flexDirection: "row",
  alignItems: "center",
  flex: 1,
},

logIcon: {
  width: 36,
  height: 36,
  borderRadius: 10,
  justifyContent: "center",
  alignItems: "center",
  marginRight: 12,
},

logDetails: {
  flex: 1,
},

logUser: {
  fontSize: 14,
  fontWeight: "600",
  color: "#111827",
  marginBottom: 2,
},

logAction: {
  fontSize: 13,
  color: "#6B7280",
  marginBottom: 2,
},

logTime: {
  fontSize: 11,
  color: "#9CA3AF",
},

deleteLogButton: {
  width: 36,
  height: 36,
  borderRadius: 10,
  backgroundColor: "#F3F4F6",
  justifyContent: "center",
  alignItems: "center",
},

// ============ CONFIRM MODAL ============
confirmModal: {
  backgroundColor: "#FFFFFF",
  borderRadius: 24,
  padding: 24,
  width: "90%",
  maxWidth: 400,
  alignItems: "center",
},

confirmIcon: {
  marginBottom: 16,
},

confirmTitle: {
  fontSize: 20,
  fontWeight: "700",
  color: "#111827",
  marginBottom: 8,
},

confirmMessage: {
  fontSize: 14,
  color: "#6B7280",
  textAlign: "center",
  marginBottom: 24,
  lineHeight: 20,
},

confirmButtons: {
  flexDirection: "row",
  width: "100%",
  gap: 12,
},

confirmCancelButton: {
  flex: 1,
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  backgroundColor: "#F3F4F6",
  borderWidth: 1,
  borderColor: "#E5E7EB",
},

confirmCancelText: {
  fontSize: 15,
  fontWeight: "600",
  color: "#6B7280",
},

confirmDeleteButton: {
  flex: 1,
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  backgroundColor: "#DC2626",
},

confirmDeleteText: {
  fontSize: 15,
  fontWeight: "700",
  color: "#FFFFFF",
},

  ...(Platform.OS === "web" && {
    container: {
      maxWidth: 1200,
      marginHorizontal: "auto",
      width: "100%",
    },
  }),
});