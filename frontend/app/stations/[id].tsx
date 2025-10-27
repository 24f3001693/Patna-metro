import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ApiService, { Station } from '../services/api';

export default function StationDetailsScreen() {
  const { id } = useLocalSearchParams();
  const [station, setStation] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadStation();
    }
  }, [id]);

  const loadStation = async () => {
    try {
      const stationData = await ApiService.getStation(id as string);
      setStation(stationData);
    } catch (error) {
      console.error('Error loading station:', error);
    } finally {
      setLoading(false);
    }
  };

  const openInMaps = () => {
    if (station) {
      const url = `https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`;
      Linking.openURL(url);
    }
  };

  const getLineColor = (line: string) => {
    return line === 'blue' ? '#2196F3' : '#F44336';
  };

  const getAmenityDetails = (amenity: string) => {
    const amenityMap: Record<string, { icon: string; label: string; color: string }> = {
      parking: { icon: 'car', label: 'Parking', color: '#2196F3' },
      atm: { icon: 'cash', label: 'ATM', color: '#4CAF50' },
      toilet: { icon: 'water', label: 'Toilet', color: '#00BCD4' },
      lift: { icon: 'arrow-up', label: 'Lift', color: '#9C27B0' },
      escalator: { icon: 'trending-up', label: 'Escalator', color: '#FF9800' },
      food_court: { icon: 'restaurant', label: 'Food Court', color: '#F44336' },
      medical: { icon: 'medical', label: 'Medical', color: '#E91E63' },
    };
    return amenityMap[amenity] || { icon: 'ellipse', label: amenity, color: '#757575' };
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Station Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      </SafeAreaView>
    );
  }

  if (!station) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Station Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Station not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Station Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Station Header */}
        <View style={[styles.stationHeader, { backgroundColor: getLineColor(station.line) }]}>
          <View style={styles.stationHeaderContent}>
            <Text style={styles.stationName}>{station.name}</Text>
            <Text style={styles.stationCode}>{station.code}</Text>
            <View style={styles.stationBadges}>
              <View style={styles.lineBadge}>
                <Text style={styles.lineBadgeText}>{station.line.toUpperCase()} LINE</Text>
              </View>
              {station.operational ? (
                <View style={styles.operationalBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
                  <Text style={styles.operationalText}>Operational</Text>
                </View>
              ) : (
                <View style={styles.upcomingBadge}>
                  <Ionicons name="time" size={14} color="#FF9800" />
                  <Text style={styles.upcomingText}>Upcoming</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Timings Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="time-outline" size={24} color="#1976D2" />
            <Text style={styles.cardTitle}>Operating Hours</Text>
          </View>
          <View style={styles.timingRow}>
            <Text style={styles.timingLabel}>First Metro:</Text>
            <Text style={styles.timingValue}>8:00 AM</Text>
          </View>
          <View style={styles.timingRow}>
            <Text style={styles.timingLabel}>Last Metro:</Text>
            <Text style={styles.timingValue}>10:00 PM</Text>
          </View>
          <View style={styles.timingRow}>
            <Text style={styles.timingLabel}>Frequency:</Text>
            <Text style={styles.timingValue}>Every 20 minutes</Text>
          </View>
        </View>

        {/* Amenities Card */}
        {station.amenities.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="business-outline" size={24} color="#1976D2" />
              <Text style={styles.cardTitle}>Facilities & Amenities</Text>
            </View>
            <View style={styles.amenitiesGrid}>
              {station.amenities.map((amenity, index) => {
                const details = getAmenityDetails(amenity);
                return (
                  <View key={index} style={styles.amenityItem}>
                    <View style={[styles.amenityIconContainer, { backgroundColor: `${details.color}20` }]}>
                      <Ionicons name={details.icon as any} size={24} color={details.color} />
                    </View>
                    <Text style={styles.amenityLabel}>{details.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Nearby Places Card */}
        {station.nearby_places.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="location-outline" size={24} color="#1976D2" />
              <Text style={styles.cardTitle}>Nearby Landmarks</Text>
            </View>
            {station.nearby_places.map((place, index) => (
              <View key={index} style={styles.placeItem}>
                <Ionicons name="pin" size={18} color="#757575" />
                <Text style={styles.placeText}>{place}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Interchange Info */}
        {station.interchange && (
          <View style={[styles.card, styles.interchangeCard]}>
            <View style={styles.interchangeHeader}>
              <Ionicons name="swap-horizontal" size={28} color="#9C27B0" />
              <View style={styles.interchangeInfo}>
                <Text style={styles.interchangeTitle}>Interchange Station</Text>
                <Text style={styles.interchangeText}>Transfer between metro lines here</Text>
              </View>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={openInMaps}>
            <Ionicons name="navigate" size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Navigate</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryActionButton]}
            onPress={() => router.push('/journey-planner')}
          >
            <Ionicons name="compass" size={24} color="#1976D2" />
            <Text style={[styles.actionButtonText, styles.secondaryActionButtonText]}>
              Plan Journey
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#1976D2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#757575',
  },
  content: {
    flex: 1,
  },
  stationHeader: {
    padding: 24,
    marginBottom: 16,
  },
  stationHeaderContent: {
    alignItems: 'center',
  },
  stationName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  stationCode: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
  },
  stationBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  lineBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  lineBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  operationalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  operationalText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 4,
  },
  upcomingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  upcomingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
    marginLeft: 12,
  },
  timingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  timingLabel: {
    fontSize: 14,
    color: '#757575',
  },
  timingValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  amenityItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 12,
  },
  amenityIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  amenityLabel: {
    fontSize: 12,
    color: '#424242',
    textAlign: 'center',
  },
  placeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  placeText: {
    fontSize: 14,
    color: '#424242',
    marginLeft: 12,
    flex: 1,
  },
  interchangeCard: {
    backgroundColor: '#F3E5F5',
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  interchangeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  interchangeInfo: {
    flex: 1,
    marginLeft: 16,
  },
  interchangeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#9C27B0',
    marginBottom: 4,
  },
  interchangeText: {
    fontSize: 13,
    color: '#7B1FA2',
  },
  actionButtonsContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#1976D2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  secondaryActionButton: {
    backgroundColor: '#E3F2FD',
  },
  secondaryActionButtonText: {
    color: '#1976D2',
  },
});
