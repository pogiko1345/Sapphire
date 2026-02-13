import { StyleSheet, Platform } from "react-native";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
  },
  loadingText: {
    marginTop: 10,
    color: "#6B7280",
  },
  header: {
    backgroundColor: "#DC2626",
    padding: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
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
  profileIcon: {
    width: 50,
    height: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  profileIconText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  headerInfo: {
    flexDirection: "row",
    marginTop: 15,
  },
  infoItem: {
    marginRight: 20,
  },
  infoLabel: {
    color: "#fff",
    fontSize: 12,
    opacity: 0.8,
  },
  infoValue: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  statusValue: {
    color: "#10B981",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 20,
  },
  statCard: {
    backgroundColor: "#ffffff",
    width: "48%",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.05)",
      }
    }),
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 10,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 5,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  viewAll: {
    color: "#0A3D91",
    fontWeight: "600",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 1,
      },
      android: {
        elevation: 1,
      },
      web: {
        boxShadow: "0px 1px 1px rgba(0, 0, 0, 0.03)",
      }
    }),
  },
  listItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  listItemSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  statusIndicator: {
    paddingHorizontal: 10,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  alertCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 1,
      },
      android: {
        elevation: 1,
      },
      web: {
        boxShadow: "0px 1px 1px rgba(0, 0, 0, 0.03)",
      }
    }),
  },
  alertHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  alertType: {
    color: "#DC2626",
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 12,
  },
  alertMessage: {
    fontSize: 14,
    color: "#111827",
    marginBottom: 5,
  },
  alertTime: {
    fontSize: 12,
    color: "#6B7280",
  },
  emptyText: {
    textAlign: "center",
    color: "#9CA3AF",
    fontStyle: "italic",
    padding: 20,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  actionButton: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.05)",
        cursor: "pointer",
      }
    }),
  },
  actionText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },

  // Add these styles to your SecurityDashboardStyles.js

// ============ HEADER RIGHT ============
headerRight: {
  flexDirection: "row",
  alignItems: "center",
},

notificationBell: {
  marginRight: 15,
  position: "relative",
},

notificationBadge: {
  position: "absolute",
  top: -5,
  right: -5,
  backgroundColor: "#FFD700",
  borderRadius: 10,
  minWidth: 18,
  height: 18,
  justifyContent: "center",
  alignItems: "center",
  paddingHorizontal: 3,
},

notificationBadgeText: {
  color: "#111827",
  fontSize: 10,
  fontWeight: "bold",
},

visitorCount: {
  color: "#FFD700",
  fontSize: 16,
  fontWeight: "bold",
},

// ============ VISITOR SECTION ============
visitorSection: {
  paddingHorizontal: 16,
  marginTop: 20,
},

sectionTitleContainer: {
  flexDirection: "row",
  alignItems: "center",
},

registerButton: {
  color: "#0A3D91",
  fontWeight: "600",
  fontSize: 14,
},

visitorActions: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: 15,
  gap: 10,
},

visitorActionButton: {
  flex: 1,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#FFFFFF",
  paddingVertical: 10,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  gap: 8,
},

visitorActionText: {
  fontSize: 13,
  fontWeight: "600",
  color: "#374151",
},

visitorCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 12,
  padding: 15,
  marginBottom: 10,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  ...Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    android: {
      elevation: 2,
    },
  }),
},

visitorHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 10,
},

visitorInfo: {
  flex: 1,
},

visitorName: {
  fontSize: 16,
  fontWeight: "600",
  color: "#111827",
  marginBottom: 2,
},

visitorPurpose: {
  fontSize: 13,
  color: "#6B7280",
},

visitorBadge: {
  backgroundColor: "#D1FAE5",
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 12,
},

visitorBadgeText: {
  color: "#059669",
  fontSize: 11,
  fontWeight: "700",
  textTransform: "uppercase",
},

visitorDetails: {
  marginBottom: 10,
},

visitorDetailRow: {
  flexDirection: "row",
  alignItems: "center",
  marginBottom: 5,
  gap: 8,
},

visitorDetailText: {
  fontSize: 13,
  color: "#6B7280",
  flex: 1,
},

visitorFooter: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingTop: 10,
  borderTopWidth: 1,
  borderTopColor: "#F3F4F6",
},

validUntil: {
  fontSize: 12,
  color: "#9CA3AF",
},

reportButton: {
  flexDirection: "row",
  alignItems: "center",
  gap: 4,
},

reportButtonText: {
  fontSize: 12,
  color: "#DC2626",
  fontWeight: "500",
},

emptyVisitorCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 12,
  padding: 30,
  alignItems: "center",
  justifyContent: "center",
  borderWidth: 1,
  borderColor: "#E5E7EB",
  borderStyle: "dashed",
},

emptySubtext: {
  fontSize: 13,
  color: "#9CA3AF",
  marginTop: 4,
},

// ============ RECENT VISITOR ============
recentVisitorItem: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: "#FFFFFF",
  padding: 12,
  borderRadius: 10,
  marginBottom: 8,
},

recentVisitorInfo: {
  flex: 1,
},

recentVisitorName: {
  fontSize: 14,
  fontWeight: "600",
  color: "#111827",
  marginBottom: 2,
},

recentVisitorTime: {
  fontSize: 12,
  color: "#6B7280",
},

completedBadge: {
  backgroundColor: "#F3F4F6",
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 12,
},

completedBadgeText: {
  color: "#6B7280",
  fontSize: 11,
  fontWeight: "500",
  textTransform: "uppercase",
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

modalFooter: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 20,
  gap: 12,
},

modalCancelButton: {
  flex: 1,
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  backgroundColor: "#F3F4F6",
  borderWidth: 1,
  borderColor: "#E5E7EB",
},

modalCancelText: {
  fontSize: 15,
  fontWeight: "600",
  color: "#6B7280",
},

modalSubmitButton: {
  flex: 1,
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  backgroundColor: "#0A3D91",
},

modalSubmitText: {
  fontSize: 15,
  fontWeight: "700",
  color: "#FFFFFF",
},

// ============ INPUT STYLES ============
inputGroup: {
  marginBottom: 16,
},

inputLabel: {
  fontSize: 14,
  fontWeight: "600",
  color: "#374151",
  marginBottom: 6,
},

input: {
  borderWidth: 1,
  borderColor: "#E5E7EB",
  borderRadius: 12,
  padding: 12,
  fontSize: 15,
  color: "#111827",
  backgroundColor: "#F9FAFB",
},

// ============ NOTIFICATION STYLES ============
notificationHeaderTitle: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
},

notificationHeaderActions: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
},

markAllButton: {
  paddingVertical: 6,
  paddingHorizontal: 12,
  backgroundColor: "#F3F4F6",
  borderRadius: 8,
},

markAllText: {
  fontSize: 12,
  color: "#0A3D91",
  fontWeight: "600",
},

notificationItem: {
  flexDirection: "row",
  padding: 12,
  borderBottomWidth: 1,
  borderBottomColor: "#F3F4F6",
  gap: 12,
},

notificationUnread: {
  backgroundColor: "#F0F9FF",
},

notificationIcon: {
  width: 40,
  height: 40,
  borderRadius: 20,
  justifyContent: "center",
  alignItems: "center",
},

notificationContent: {
  flex: 1,
},

notificationHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 2,
},

notificationTitle: {
  fontSize: 14,
  fontWeight: "600",
  color: "#111827",
},

unreadDot: {
  width: 8,
  height: 8,
  borderRadius: 4,
  backgroundColor: "#0A3D91",
},

notificationMessage: {
  fontSize: 13,
  color: "#6B7280",
  marginBottom: 4,
},

notificationTime: {
  fontSize: 11,
  color: "#9CA3AF",
},

emptyNotifications: {
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: 40,
  gap: 12,
},
});