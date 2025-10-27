import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import ApiService, { Station } from '../services/api';

export default function NearbyStationsScreen() {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  useEffect(() => {
    requestLocation();
  }, []);

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please enable location access to find nearby stations');
        setLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(currentLocation);
      await loadNearbyStations(currentLocation.coords.latitude, currentLocation.coords.longitude);
    } catch (error) {
      Alert.alert('Error', 'Failed to get your location');
      setLoading(false);
    }
  };

  const loadNearbyStations = async (latitude: number, longitude: number) => {
    try {
      const nearbyStations = await ApiService.getNearbyStations(latitude, longitude, 10);
      setStations(nearbyStations);
    } catch (error) {
      Alert.alert('Error', 'Failed to load nearby stations');
    } finally {
      setLoading(false);
    }
  };

  const openInMaps = (station: Station) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}&travelmode=driving`;
    Linking.openURL(url);
  };

  const getLineColor = (line: string) => {
    return line === 'blue' ? '#2196F3' : '#F44336';
  };

  const renderStation = ({ item }: { item: Station }) => (
    <View style={styles.stationCard}>
      <View style={[styles.lineIndicator, { backgroundColor: getLineColor(item.line) }]} />
      <View style={styles.stationContent}>
        <View style={styles.stationHeader}>
          <View style={styles.stationLeft}>
            <Text style={styles.stationName}>{item.name}</Text>
            <View style={styles.stationMeta}>
              <View style={[styles.lineBadge, { backgroundColor: getLineColor(item.line) }]}>
                <Text style={styles.lineBadgeText}>{item.line.toUpperCase()}</Text>
              </View>
              <Text style={styles.stationCode}>{item.code}</Text>
            </View>
          </View>
          {item.operational && <View style={styles.operationalDot} />}
        </View>

        <View style={styles.distanceContainer}>
          <Ionicons name="location" size={18} color="#1976D2" />
          <Text style={styles.distanceText}>{item.distance_km?.toFixed(2)} km away</Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => router.push(`/stations/${item.id}` as any)}
          >
            <Ionicons name="information-circle-outline" size={20} color="#1976D2" />
            <Text style={styles.detailsButtonText}>Details</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navigateButton} onPress={() => openInMaps(item)}>
            <Ionicons name="navigate" size={20} color="#FFFFFF" />
            <Text style={styles.navigateButtonText}>Navigate</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nearby Stations</Text>
        <TouchableOpacity onPress={requestLocation} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
          <Text style={styles.loadingText}>Finding nearby stations...</Text>
        </View>
      ) : location ? (
        <>
          <View style={styles.locationInfo}>
            <Ionicons name="pin" size={20} color="#4CAF50" />
            <Text style={styles.locationText}>Using your current location</Text>
          </View>
          <FlatList
            data={stations}
            keyExtractor={(item) => item.id}
            renderItem={renderStation}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="location-outline" size={64} color="#E0E0E0" />
                <Text style={styles.emptyText}>No nearby stations found</Text>
              </View>
            }
          />
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="location-outline" size={64} color="#E0E0E0" />
          <Text style={styles.emptyText}>Location access required</Text>
          <TouchableOpacity style={styles.retryButton} onPress={requestLocation}>
            <Text style={styles.retryButtonText}>Enable Location</Text>
          </TouchableOpacity>
        </View>
      )}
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
  refreshButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#757575',
    marginTop: 16,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
  },
  locationText: {
    fontSize: 13,
    color: '#4CAF50',
    marginLeft: 8,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  stationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  lineIndicator: {
    width: 5,
  },
  stationContent: {
    flex: 1,
    padding: 16,
  },
  stationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  stationLeft: {
    flex: 1,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 6,
  },
  stationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lineBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginRight: 8,
  },
  lineBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stationCode: {
    fontSize: 12,
    color: '#757575',
  },
  operationalDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  distanceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1976D2',
    marginLeft: 6,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  detailsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 10,
    borderRadius: 8,
  },
  detailsButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1976D2',
    marginLeft: 6,
  },
  navigateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1976D2',
    paddingVertical: 10,
    borderRadius: 8,
  },
  navigateButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#9E9E9E',
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
