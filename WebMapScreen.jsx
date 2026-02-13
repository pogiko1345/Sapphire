import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from '../styles/mainStyles';
import { MapStyles } from '../styles/MapStyles'; 

export default function WebMapScreen({ navigation }) {
  const [locations, setLocations] = useState([
    {
      id: 1,
      name: 'Main Gate',
      type: 'Entrance',
      status: 'open',
      occupancy: '45 people',
      lastScan: '2 mins ago',
      coordinates: '14.6091, 121.0223',
    },
    {
      id: 2,
      name: 'Library',
      type: 'Academic',
      status: 'open',
      occupancy: '120 people',
      lastScan: '5 mins ago',
      coordinates: '14.6098, 121.0220',
    },
    {
      id: 3,
      name: 'Hangar A',
      type: 'Restricted',
      status: 'restricted',
      occupancy: '12 people',
      lastScan: '10 mins ago',
      coordinates: '14.6102, 121.0235',
    },
    {
      id: 4,
      name: 'Cafeteria',
      type: 'Public',
      status: 'open',
      occupancy: '85 people',
      lastScan: '1 min ago',
      coordinates: '14.6085, 121.0215',
    },
    {
      id: 5,
      name: 'Dormitory',
      type: 'Residential',
      status: 'open',
      occupancy: '200 people',
      lastScan: '15 mins ago',
      coordinates: '14.6078, 121.0240',
    },
  ]);

  const openGoogleMaps = (coords) => {
    if (Platform.OS === 'web') {
      window.open(`https://www.google.com/maps?q=${coords}`, '_blank');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'open': return '#10B981';
      case 'closed': return '#EF4444';
      case 'restricted': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  const getLocationIcon = (type) => {
    switch(type) {
      case 'Entrance': return 'git-compare-outline';
      case 'Academic': return 'library-outline';
      case 'Restricted': return 'alert-circle-outline';
      case 'Public': return 'people-outline';
      case 'Residential': return 'home-outline';
      default: return 'location-outline';
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContainer}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={{ position: 'absolute', left: 20, top: 50 }}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { textAlign: 'center', marginTop: 50 }]}>
          Campus Map
        </Text>
        <Text style={[styles.headerSubtitle, { textAlign: 'center' }]}>
          Real-time Access Points
        </Text>
      </View>

      {/* Map Visualization */}
      <View style={MapStyles.mapVisualization}>
        <View style={MapStyles.mapGrid}>
          {/* Simulated map with locations */}
          <View style={[MapStyles.mapPoint, { top: '20%', left: '30%' }]}>
            <Ionicons name="git-compare-outline" size={24} color="#0A3D91" />
            <Text style={MapStyles.mapPointLabel}>Gate 1</Text>
          </View>
          
          <View style={[MapStyles.mapPoint, { top: '40%', left: '60%' }]}>
            <Ionicons name="library-outline" size={24} color="#3B82F6" />
            <Text style={MapStyles.mapPointLabel}>Library</Text>
          </View>
          
          <View style={[MapStyles.mapPoint, { top: '60%', left: '40%' }]}>
            <Ionicons name="airplane-outline" size={24} color="#F59E0B" />
            <Text style={MapStyles.mapPointLabel}>Hangar</Text>
          </View>
          
          <View style={[MapStyles.mapPoint, { top: '70%', left: '20%' }]}>
            <Ionicons name="cafe-outline" size={24} color="#10B981" />
            <Text style={MapStyles.mapPointLabel}>Cafeteria</Text>
          </View>
          
          {/* User position */}
          <View style={MapStyles.userPosition}>
            <Ionicons name="person-circle" size={32} color="#DC2626" />
            <Text style={MapStyles.userLabel}>You</Text>
          </View>
        </View>
        
        <Text style={MapStyles.mapLegend}>
          🟢 Open 🔴 Closed 🟡 Restricted
        </Text>
      </View>

      {/* Location Cards */}
      <View style={MapStyles.locationsContainer}>
        <Text style={MapStyles.sectionTitle}>Access Points</Text>
        
        {locations.map((location) => (
          <View key={location.id} style={MapStyles.locationCard}>
            <View style={MapStyles.locationHeader}>
              <View style={MapStyles.locationIconContainer}>
                <Ionicons 
                  name={getLocationIcon(location.type)} 
                  size={24} 
                  color="#0A3D91" 
                />
              </View>
              
              <View style={{ flex: 1 }}>
                <Text style={MapStyles.locationName}>{location.name}</Text>
                <Text style={MapStyles.locationType}>{location.type}</Text>
              </View>
              
              <View style={[
                MapStyles.statusBadge,
                { backgroundColor: getStatusColor(location.status) }
              ]}>
                <Text style={MapStyles.statusText}>
                  {location.status.toUpperCase()}
                </Text>
              </View>
            </View>
            
            <View style={MapStyles.locationDetails}>
              <View style={MapStyles.detailItem}>
                <Ionicons name="people-outline" size={16} color="#6B7280" />
                <Text style={MapStyles.detailText}>{location.occupancy}</Text>
              </View>
              
              <View style={MapStyles.detailItem}>
                <Ionicons name="time-outline" size={16} color="#6B7280" />
                <Text style={MapStyles.detailText}>Scan: {location.lastScan}</Text>
              </View>
            </View>
            
            <View style={MapStyles.actionRow}>
              <TouchableOpacity
                style={MapStyles.actionButton}
                onPress={() => openGoogleMaps(location.coordinates)}
              >
                <Ionicons name="navigate-outline" size={18} color="#0A3D91" />
                <Text style={MapStyles.actionText}>Navigate</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[MapStyles.actionButton, { backgroundColor: '#F3F4F6' }]}
                onPress={() => console.log('View details:', location.id)}
              >
                <Ionicons name="information-circle-outline" size={18} color="#6B7280" />
                <Text style={[MapStyles.actionText, { color: '#6B7280' }]}>Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      {/* Stats Card */}
      <View style={MapStyles.statsCard}>
        <Text style={MapStyles.statsTitle}>Campus Stats</Text>
        <View style={MapStyles.statsGrid}>
          <View style={MapStyles.statItem}>
            <Text style={MapStyles.statNumber}>462</Text>
            <Text style={MapStyles.statLabel}>People on Campus</Text>
          </View>
          <View style={MapStyles.statItem}>
            <Text style={MapStyles.statNumber}>8</Text>
            <Text style={MapStyles.statLabel}>Access Points</Text>
          </View>
          <View style={MapStyles.statItem}>
            <Text style={MapStyles.statNumber}>15</Text>
            <Text style={MapStyles.statLabel}>Scans (Last Hour)</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}