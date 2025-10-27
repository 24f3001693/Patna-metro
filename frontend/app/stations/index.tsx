import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ApiService, { Station } from '../services/api';

export default function StationsScreen() {
  const [stations, setStations] = useState<Station[]>([]);
  const [filteredStations, setFilteredStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLine, setSelectedLine] = useState<'all' | 'blue' | 'red'>('all');

  useEffect(() => {
    loadStations();
  }, []);

  useEffect(() => {
    filterStations();
  }, [searchQuery, selectedLine, stations]);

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

  const filterStations = () => {
    let filtered = stations;

    // Filter by line
    if (selectedLine !== 'all') {
      filtered = filtered.filter((s) => s.line === selectedLine);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.code.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort by line and order
    filtered.sort((a, b) => {
      if (a.line === b.line) {
        return a.order - b.order;
      }
      return a.line.localeCompare(b.line);
    });

    setFilteredStations(filtered);
  };

  const getLineColor = (line: string) => {
    return line === 'blue' ? '#2196F3' : '#F44336';
  };

  const renderStation = ({ item }: { item: Station }) => (
    <TouchableOpacity
      style={styles.stationCard}
      onPress={() => router.push(`/stations/${item.id}` as any)}
      activeOpacity={0.7}
    >
      <View style={[styles.lineIndicator, { backgroundColor: getLineColor(item.line) }]} />
      <View style={styles.stationContent}>
        <View style={styles.stationHeader}>
          <Text style={styles.stationName}>{item.name}</Text>
          {item.operational ? (
            <View style={styles.operationalDot} />
          ) : (
            <View style={styles.upcomingBadge}>
              <Text style={styles.upcomingText}>Upcoming</Text>
            </View>
          )}
        </View>
        <View style={styles.stationMeta}>
          <View style={[styles.lineBadge, { backgroundColor: getLineColor(item.line) }]}>
            <Text style={styles.lineBadgeText}>{item.line.toUpperCase()} LINE</Text>
          </View>
          <Text style={styles.stationCode}>{item.code}</Text>
          {item.interchange && (
            <View style={styles.interchangeIcon}>
              <Ionicons name="swap-horizontal" size={14} color="#9C27B0" />
            </View>
          )}
        </View>
        {item.amenities.length > 0 && (
          <View style={styles.amenitiesRow}>
            {item.amenities.slice(0, 4).map((amenity, index) => (
              <View key={index} style={styles.amenityIcon}>
                {getAmenityIcon(amenity)}
              </View>
            ))}
            {item.amenities.length > 4 && (
              <Text style={styles.moreAmenities}>+{item.amenities.length - 4} more</Text>
            )}
          </View>
        )}
      </View>
      <Ionicons name="chevron-forward" size={24} color="#BDBDBD" />
    </TouchableOpacity>
  );

  const getAmenityIcon = (amenity: string) => {
    const iconMap: Record<string, string> = {
      parking: 'car',
      atm: 'cash',
      toilet: 'water',
      lift: 'arrow-up',
      escalator: 'trending-up',
      food_court: 'restaurant',
      medical: 'medical',
    };
    return <Ionicons name={iconMap[amenity] as any || 'ellipse'} size={16} color="#757575" />;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Stations</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#757575" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search stations..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9E9E9E"
        />
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterChip, selectedLine === 'all' && styles.filterChipActive]}
          onPress={() => setSelectedLine('all')}
        >
          <Text style={[styles.filterText, selectedLine === 'all' && styles.filterTextActive]}>
            All Lines
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterChip,
            selectedLine === 'blue' && styles.filterChipActive,
            { borderColor: '#2196F3' },
          ]}
          onPress={() => setSelectedLine('blue')}
        >
          <Text style={[styles.filterText, selectedLine === 'blue' && styles.filterTextActive]}>
            Blue Line
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterChip,
            selectedLine === 'red' && styles.filterChipActive,
            { borderColor: '#F44336' },
          ]}
          onPress={() => setSelectedLine('red')}
        >
          <Text style={[styles.filterText, selectedLine === 'red' && styles.filterTextActive]}>
            Red Line
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      ) : (
        <FlatList
          data={filteredStations}
          keyExtractor={(item) => item.id}
          renderItem={renderStation}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search" size={64} color="#E0E0E0" />
              <Text style={styles.emptyText}>No stations found</Text>
            </View>
          }
        />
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#212121',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#BDBDBD',
    backgroundColor: '#FFFFFF',
  },
  filterChipActive: {
    backgroundColor: '#1976D2',
    borderColor: '#1976D2',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#757575',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    alignItems: 'center',
    marginBottom: 8,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    flex: 1,
  },
  operationalDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
    marginLeft: 8,
  },
  upcomingBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  upcomingText: {
    fontSize: 10,
    color: '#FF9800',
    fontWeight: '600',
  },
  stationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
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
    marginRight: 8,
  },
  interchangeIcon: {
    backgroundColor: '#F3E5F5',
    padding: 4,
    borderRadius: 4,
  },
  amenitiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  amenityIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreAmenities: {
    fontSize: 11,
    color: '#757575',
    marginLeft: 4,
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
  },
});
