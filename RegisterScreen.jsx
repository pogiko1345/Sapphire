import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
} from "react-native";
import { CommonActions } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import registerStyles from "../styles/RegisterStyles";

export default function RegisterScreen({ navigation }) {
  const goToLogin = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Login" }],
      })
    );
  };

  const roles = [
    {
      id: "student",
      title: "Student",
      subtitle: "Aviation Students & Trainees",
      icon: "school-outline",
      iconFilled: "school",
      color: "#0A3D91",
      bgColor: "#E6F0FF",
      lightBg: "#F5F9FF",
      screen: "StudentRegister",
      badge: "🎓 Most Popular",
      features: ["Classroom access", "Lab facilities", "Training areas"],
    },
    {
      id: "staff",
      title: "Staff",
      subtitle: "Faculty & Administrative Staff",
      icon: "briefcase-outline",
      iconFilled: "briefcase",
      color: "#059669",
      bgColor: "#E3F2E9",
      lightBg: "#F4FAF6",
      screen: "StaffRegister",
      badge: "👔 Professional",
      features: ["Office access", "Meeting rooms", "Faculty areas"],
    },
    {
      id: "security",
      title: "Security",
      subtitle: "Security Personnel & Officers",
      icon: "shield-outline",
      iconFilled: "shield",
      color: "#DC2626",
      bgColor: "#FEE2E2",
      lightBg: "#FEF5F5",
      screen: "SecurityRegister",
      badge: "🛡️ Authorized",
      features: ["Access monitoring", "Patrol routes", "Security systems"],
    },
  ];

  return (
    <SafeAreaView style={registerStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A3D91" />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={registerStyles.scrollContainer}
      >
        {/* Header */}
        <View style={registerStyles.header}>
          <View style={registerStyles.headerContent}>
            <View style={registerStyles.headerIcon}>
              <Ionicons name="person-add" size={32} color="#FFFFFF" />
            </View>
            <Text style={registerStyles.headerTitle}>Create Account</Text>
            <Text style={registerStyles.headerSubtitle}>
              Select your role to get started
            </Text>
          </View>
        </View>

        {/* Main Content */}
        <View style={registerStyles.content}>
          {/* Welcome Text */}
          <View style={registerStyles.welcomeContainer}>
            <Text style={registerStyles.welcomeTitle}>
              Welcome to SafePass
            </Text>
            <Text style={registerStyles.welcomeText}>
              Choose the account type that matches your role at Sapphire Aviation.
            </Text>
          </View>

          {/* Role Cards Grid */}
          <View style={registerStyles.rolesContainer}>
            <Text style={registerStyles.sectionTitle}>Select Account Type</Text>
            
            {roles.map((role) => (
              <TouchableOpacity
                key={role.id}
                style={[registerStyles.roleCard, { borderColor: role.color + '20' }]}
                onPress={() => navigation.navigate(role.screen)}
                activeOpacity={0.7}
              >
                {/* Card Header with Icon */}
                <View style={registerStyles.cardHeader}>
                  <View style={[registerStyles.iconContainer, { backgroundColor: role.bgColor }]}>
                    <Ionicons name={role.iconFilled} size={32} color={role.color} />
                  </View>
                  <View style={registerStyles.titleContainer}>
                    <View style={registerStyles.titleRow}>
                      <Text style={registerStyles.roleTitle}>{role.title}</Text>
                      <View style={[registerStyles.badge, { backgroundColor: role.bgColor }]}>
                        <Text style={[registerStyles.badgeText, { color: role.color }]}>
                          {role.badge}
                        </Text>
                      </View>
                    </View>
                    <Text style={registerStyles.roleSubtitle}>{role.subtitle}</Text>
                  </View>
                </View>

                {/* Features List */}
                <View style={registerStyles.featuresContainer}>
                  {role.features.map((feature, index) => (
                    <View key={index} style={registerStyles.featureItem}>
                      <View style={[registerStyles.featureDot, { backgroundColor: role.color }]} />
                      <Text style={registerStyles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>

                {/* Card Footer with Action */}
                <View style={registerStyles.cardFooter}>
                  <Text style={[registerStyles.registerText, { color: role.color }]}>
                    Register as {role.title}
                  </Text>
                  <View style={[registerStyles.arrowCircle, { backgroundColor: role.color }]}>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Quick Info Cards */}
          <View style={registerStyles.quickInfoContainer}>
            <View style={registerStyles.quickInfoCard}>
              <Ionicons name="card-outline" size={22} color="#0A3D91" />
              <View style={registerStyles.quickInfoText}>
                <Text style={registerStyles.quickInfoTitle}>NFC Card Included</Text>
                <Text style={registerStyles.quickInfoSubtitle}>Free issuance</Text>
              </View>
            </View>
            
            <View style={registerStyles.quickInfoCard}>
              <Ionicons name="time-outline" size={22} color="#059669" />
              <View style={registerStyles.quickInfoText}>
                <Text style={registerStyles.quickInfoTitle}>Fast Processing</Text>
                <Text style={registerStyles.quickInfoSubtitle}>~5 minutes</Text>
              </View>
            </View>
            
            <View style={registerStyles.quickInfoCard}>
              <Ionicons name="shield-checkmark-outline" size={22} color="#DC2626" />
              <View style={registerStyles.quickInfoText}>
                <Text style={registerStyles.quickInfoTitle}>ID Verification</Text>
                <Text style={registerStyles.quickInfoSubtitle}>Required</Text>
              </View>
            </View>
          </View>

          {/* Sign In Section */}
          <View style={registerStyles.signInContainer}>
            <Text style={registerStyles.signInText}>
              Already have an account?
            </Text>
            <TouchableOpacity
              style={registerStyles.signInButton}
              onPress={goToLogin}
              activeOpacity={0.7}
            >
              <Text style={registerStyles.signInButtonText}>Sign In</Text>
              <Ionicons name="arrow-forward" size={16} color="#0A3D91" />
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={registerStyles.footer}>
            <Ionicons name="information-circle-outline" size={14} color="#9CA3AF" />
            <Text style={registerStyles.footerText}>
              By registering, you agree to our Terms of Service and Privacy Policy
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}