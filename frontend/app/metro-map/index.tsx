import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Line, Circle, Text as SvgText, G, Rect } from 'react-native-svg';
import ApiService, { Station } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAP_WIDTH = SCREEN_WIDTH * 2;
const MAP_HEIGHT = 600;

export default function MetroMapScreen() {
  const [stations, setStations] = useState<Station[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStations();
  }, []);

  const loadStations = async () => {
    try {
      const allStations = await ApiService.getAllStations();
      setStations(allStations);
    } catch (error) {
      console.error('Error loading stations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLineColor = (line: string) => {
    return line === 'blue' ? '#2196F3' : '#F44336';
  };

  const renderMetroMap = () => {
    const blueStations = stations.filter((s) => s.line === 'blue').sort((a, b) => a.order - b.order);
    const redStations = stations.filter((s) => s.line === 'red').sort((a, b) => a.order - b.order);

    const stationSpacing = 100;
    const startX = 150;
    const blueY = 200;
    const redY = 400;

    return (
      <Svg width={MAP_WIDTH} height={MAP_HEIGHT}>
        {/* Blue Line */}
        {blueStations.map((station, index) => {
          if (index < blueStations.length - 1) {
            return (
              <Line
                key={`blue-line-${index}`}
                x1={startX + index * stationSpacing}
                y1={blueY}
                x2={startX + (index + 1) * stationSpacing}
                y2={blueY}
                stroke="#2196F3"
                strokeWidth="6"
              />
            );
          }
          return null;
        })}

        {/* Red Line */}
        {redStations.map((station, index) => {
          if (index < redStations.length - 1) {
            return (
              <Line
                key={`red-line-${index}`}
                x1={startX + index * stationSpacing}
                y1={redY}
                x2={startX + (index + 1) * stationSpacing}
                y2={redY}
                stroke="#F44336"
                strokeWidth="6"
              />
            );
          }
          return null;
        })}

        {/* Blue Line Stations */}
        {blueStations.map((station, index) => (
          <G key={`blue-station-${station.id}`}>
            <Circle
              cx={startX + index * stationSpacing}
              cy={blueY}
              r={station.interchange ? 12 : 8}
              fill={station.operational ? '#4CAF50' : '#BDBDBD'}
              stroke="#FFFFFF"
              strokeWidth="3"
              onPress={() => setSelectedStation(station)}
            />
            <SvgText
              x={startX + index * stationSpacing}
              y={blueY - 20}
              fill="#424242"
              fontSize="10"
              fontWeight="600"
              textAnchor="middle"
            >
              {station.code}
            </SvgText>
          </G>
        ))}

        {/* Red Line Stations */}
        {redStations.map((station, index) => (
          <G key={`red-station-${station.id}`}>
            <Circle
              cx={startX + index * stationSpacing}
              cy={redY}
              r={station.interchange ? 12 : 8}
              fill={station.operational ? '#4CAF50' : '#BDBDBD'}
              stroke="#FFFFFF"
              strokeWidth="3"
              onPress={() => setSelectedStation(station)}
            />
            <SvgText
              x={startX + index * stationSpacing}
              y={redY + 30}
              fill="#424242"
              fontSize="10"
              fontWeight="600"
              textAnchor="middle"
            >
              {station.code}
            </SvgText>
          </G>
        ))}

        {/* Legend */}
        <G x="20" y="20">
          <Rect x="0" y="0" width="180" height="100" fill="#FFFFFF" opacity="0.95" rx="8" />
          <SvgText x="10" y="20" fill="#212121" fontSize="12" fontWeight="700">
            Metro Lines
          </SvgText>
          <Line x1="10" y1="35" x2="40" y2="35" stroke="#2196F3" strokeWidth="4" />
          <SvgText x="50" y="40" fill="#424242" fontSize="11">
            Blue Line
          </SvgText>
          <Line x1="10" y1="55" x2="40" y2="55" stroke="#F44336" strokeWidth="4" />
          <SvgText x="50" y="60" fill="#424242" fontSize="11">
            Red Line
          </SvgText>
          <Circle cx="20" cy="75" r="6" fill="#4CAF50" stroke="#FFFFFF" strokeWidth="2" />
          <SvgText x="35" y="80" fill="#424242" fontSize="11">
            Operational
          </SvgText>
        </G>
      </Svg>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Metro Map</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      ) : (
        <>
          <View style={styles.infoBar}>
            <Ionicons name="information-circle" size={20} color="#1976D2" />
            <Text style={styles.infoText}>Scroll map horizontally. Tap stations for details.</Text>
          </View>

          <ScrollView
            horizontal
            style={styles.mapContainer}
            contentContainerStyle={styles.mapContent}
            showsHorizontalScrollIndicator={false}
          >
            {renderMetroMap()}
          </ScrollView>

          {selectedStation && (
            <View style={styles.stationDetailsCard}>
              <View style={styles.stationDetailsHeader}>
                <View style={styles.stationDetailsLeft}>
                  <View
                    style={[
                      styles.stationLineIndicator,
                      { backgroundColor: getLineColor(selectedStation.line) },
                    ]}
                  />
                  <View>
                    <Text style={styles.stationDetailsName}>{selectedStation.name}</Text>
                    <Text style={styles.stationDetailsCode}>{selectedStation.code}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => setSelectedStation(null)}>
                  <Ionicons name="close-circle" size={28} color="#9E9E9E" />
                </TouchableOpacity>
              </View>

              <View style={styles.stationDetailsContent}>
                {selectedStation.operational ? (
                  <View style={styles.operationalBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.operationalText}>Currently Operational</Text>
                  </View>
                ) : (
                  <View style={styles.upcomingBadge}>
                    <Ionicons name="time" size={16} color="#FF9800" />
                    <Text style={styles.upcomingText}>Upcoming Station</Text>
                  </View>
                )}

                {selectedStation.interchange && (
                  <View style={styles.interchangeBadge}>
                    <Ionicons name="swap-horizontal" size={16} color="#9C27B0" />
                    <Text style={styles.interchangeText}>Interchange Station</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.viewDetailsButton}
                  onPress={() => router.push(`/stations/${selectedStation.id}` as any)}
                >
                  <Text style={styles.viewDetailsText}>View Full Details</Text>
                  <Ionicons name="arrow-forward" size={16} color="#1976D2" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#1976D2',
    marginLeft: 8,
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    marginTop: 16,
  },
  mapContent: {
    padding: 20,
  },
  stationDetailsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  stationDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stationDetailsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  stationLineIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  stationDetailsName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
  },
  stationDetailsCode: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  stationDetailsContent: {
    gap: 8,
  },
  operationalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 8,
    borderRadius: 8,
  },
  operationalText: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 8,
  },
  upcomingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 8,
    borderRadius: 8,
  },
  upcomingText: {
    fontSize: 13,
    color: '#FF9800',
    fontWeight: '600',
    marginLeft: 8,
  },
  interchangeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E5F5',
    padding: 8,
    borderRadius: 8,
  },
  interchangeText: {
    fontSize: 13,
    color: '#9C27B0',
    fontWeight: '600',
    marginLeft: 8,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginTop: 4,
  },
  viewDetailsText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '600',
    marginRight: 6,
  },
});
