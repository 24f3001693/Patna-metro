import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ApiService, { Station, RouteResponse } from '../services/api';
import StationPicker from '../components/StationPicker';
import { useRecentRoutesStore } from '../store/recentRoutesStore';

export default function JourneyPlannerScreen() {
  const [stations, setStations] = useState<Station[]>([]);
  const [sourceStation, setSourceStation] = useState<Station | null>(null);
  const [destinationStation, setDestinationStation] = useState<Station | null>(null);
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState<RouteResponse | null>(null);

  const { addRoute } = useRecentRoutesStore();

  useEffect(() => {
    loadStations();
  }, []);

  const loadStations = async () => {
    try {
      const allStations = await ApiService.getAllStations();
      setStations(allStations);
    } catch (error) {
      Alert.alert('Error', 'Failed to load stations');
    }
  };

  const handlePlanJourney = async () => {
    if (!sourceStation || !destinationStation) {
      Alert.alert('Error', 'Please select both source and destination');
      return;
    }

    if (sourceStation.id === destinationStation.id) {
      Alert.alert('Error', 'Source and destination cannot be same');
      return;
    }

    setLoading(true);
    try {
      const calculatedRoute = await ApiService.calculateRoute(sourceStation.id, destinationStation.id);
      setRoute(calculatedRoute);
      await addRoute(calculatedRoute);
    } catch (error) {
      Alert.alert('Error', 'Failed to calculate route');
    } finally {
      setLoading(false);
    }
  };

  const handleSwapStations = () => {
    const temp = sourceStation;
    setSourceStation(destinationStation);
    setDestinationStation(temp);
  };

  const handleReset = () => {
    setRoute(null);
    setSourceStation(null);
    setDestinationStation(null);
  };

  const getLineColor = (line: string) => {
    return line === 'blue' ? '#2196F3' : '#F44336';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Plan Journey</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!route ? (
          <View style={styles.plannerCard}>
            <StationPicker
              stations={stations}
              selectedStation={sourceStation}
              onSelect={setSourceStation}
              label="From (Source)"
              placeholder="Select starting station"
            />

            <View style={styles.swapContainer}>
              <View style={styles.divider} />
              <TouchableOpacity
                style={styles.swapButton}
                onPress={handleSwapStations}
                activeOpacity={0.7}
              >
                <Ionicons name="swap-vertical" size={24} color="#1976D2" />
              </TouchableOpacity>
              <View style={styles.divider} />
            </View>

            <StationPicker
              stations={stations}
              selectedStation={destinationStation}
              onSelect={setDestinationStation}
              label="To (Destination)"
              placeholder="Select destination station"
            />

            <TouchableOpacity
              style={[
                styles.planButton,
                (!sourceStation || !destinationStation) && styles.planButtonDisabled,
              ]}
              onPress={handlePlanJourney}
              disabled={!sourceStation || !destinationStation || loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="navigate" size={24} color="#FFFFFF" />
                  <Text style={styles.planButtonText}>Plan Journey</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            {/* Route Summary */}
            <View style={styles.routeSummaryCard}>
              <View style={styles.routeHeader}>
                <View style={styles.routePoint}>
                  <View style={[styles.routeDot, { backgroundColor: '#4CAF50' }]} />
                  <View style={styles.routeInfo}>
                    <Text style={styles.routeLabel}>From</Text>
                    <Text style={styles.routeStationName}>{route.source.name}</Text>
                  </View>
                </View>

                <View style={styles.routeMetrics}>
                  <View style={styles.metricItem}>
                    <Ionicons name="time" size={18} color="#1976D2" />
                    <Text style={styles.metricText}>{route.travel_time_minutes} min</Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Ionicons name="cash" size={18} color="#4CAF50" />
                    <Text style={styles.metricText}>₹{route.fare}</Text>
                  </View>
                </View>

                <View style={styles.routePoint}>
                  <View style={[styles.routeDot, { backgroundColor: '#F44336' }]} />
                  <View style={styles.routeInfo}>
                    <Text style={styles.routeLabel}>To</Text>
                    <Text style={styles.routeStationName}>{route.destination.name}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.routeStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Distance</Text>
                  <Text style={styles.statValue}>{route.distance_km} km</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Stations</Text>
                  <Text style={styles.statValue}>{route.stations.length}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Interchanges</Text>
                  <Text style={styles.statValue}>{route.interchanges.length}</Text>
                </View>
              </View>
            </View>

            {/* Instructions */}
            <View style={styles.instructionsCard}>
              <Text style={styles.sectionTitle}>Travel Instructions</Text>
              {route.instructions.map((instruction, index) => (
                <View key={index} style={styles.instructionItem}>
                  <View style={styles.instructionNumber}>
                    <Text style={styles.instructionNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.instructionText}>{instruction}</Text>
                </View>
              ))}
            </View>

            {/* Stations on Route */}
            <View style={styles.stationsCard}>
              <Text style={styles.sectionTitle}>Stations on Route</Text>
              {route.stations.map((station, index) => (
                <View key={station.id} style={styles.routeStationItem}>
                  <View style={styles.routeStationLeft}>
                    {index === 0 ? (
                      <View style={[styles.routeStationDot, { backgroundColor: '#4CAF50' }]} />
                    ) : index === route.stations.length - 1 ? (
                      <View style={[styles.routeStationDot, { backgroundColor: '#F44336' }]} />
                    ) : (
                      <View style={[styles.routeStationDot, { backgroundColor: getLineColor(station.line) }]} />
                    )}
                    {index < route.stations.length - 1 && <View style={styles.routeStationLine} />}
                  </View>
                  <View style={styles.routeStationContent}>
                    <Text style={styles.routeStationName}>{station.name}</Text>
                    <View style={styles.routeStationMeta}>
                      <View style={[styles.routeLineBadge, { backgroundColor: getLineColor(station.line) }]}>
                        <Text style={styles.routeLineBadgeText}>{station.line.toUpperCase()}</Text>
                      </View>
                      {station.interchange && (
                        <View style={styles.interchangeBadge}>
                          <Ionicons name="swap-horizontal" size={12} color="#FF9800" />
                          <Text style={styles.interchangeText}>Interchange</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.secondaryButton} onPress={handleReset}>
                <Ionicons name="refresh" size={20} color="#1976D2" />
                <Text style={styles.secondaryButtonText}>Plan New Journey</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push('/metro-map')}
              >
                <Ionicons name="map" size={20} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>View on Map</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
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
  content: {
    flex: 1,
  },
  plannerCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  swapContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  swapButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  planButton: {
    backgroundColor: '#1976D2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 24,
  },
  planButtonDisabled: {
    backgroundColor: '#BDBDBD',
  },
  planButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  routeSummaryCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  routeHeader: {
    marginBottom: 20,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  routeDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  routeInfo: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 2,
  },
  routeStationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  routeMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    marginLeft: 28,
    marginBottom: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginLeft: 6,
  },
  routeStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1976D2',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
  },
  instructionsCard: {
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 16,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  instructionNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1976D2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  instructionNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  instructionText: {
    flex: 1,
    fontSize: 14,
    color: '#424242',
    lineHeight: 20,
  },
  stationsCard: {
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
  routeStationItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  routeStationLeft: {
    alignItems: 'center',
    marginRight: 12,
  },
  routeStationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  routeStationLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 4,
  },
  routeStationContent: {
    flex: 1,
    paddingVertical: 8,
  },
  routeStationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  routeLineBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  routeLineBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  interchangeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  interchangeText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#FF9800',
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 14,
    borderRadius: 12,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1976D2',
    marginLeft: 6,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1976D2',
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 6,
  },
});
