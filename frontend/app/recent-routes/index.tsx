import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useRecentRoutesStore } from '../store/recentRoutesStore';

export default function RecentRoutesScreen() {
  const { routes, loadRoutes, deleteRoute, clearRoutes } = useRecentRoutesStore();

  useEffect(() => {
    loadRoutes();
  }, []);

  const handleReplan = (sourceId: string, destinationId: string) => {
    router.push('/journey-planner');
    // Note: You'd need to pass the station IDs to the journey planner
    // This could be done via URL params or global state
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Route',
      'Are you sure you want to delete this route from history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteRoute(id),
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Routes',
      'Are you sure you want to clear all recent routes?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: clearRoutes,
        },
      ]
    );
  };

  const getLineColor = (line: string) => {
    return line === 'blue' ? '#2196F3' : '#F44336';
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  };

  const renderRoute = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.routeCard}
      onPress={() => handleReplan(item.route.source.id, item.route.destination.id)}
      activeOpacity={0.7}
    >
      <View style={styles.routeMain}>
        <View style={styles.routeStations}>
          <View style={styles.routePoint}>
            <View style={[styles.routeDot, { backgroundColor: '#4CAF50' }]} />
            <View style={styles.stationInfo}>
              <Text style={styles.stationName}>{item.route.source.name}</Text>
              <View style={[styles.lineBadge, { backgroundColor: getLineColor(item.route.source.line) }]}>
                <Text style={styles.lineBadgeText}>{item.route.source.line.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.routeArrow}>
            <Ionicons name="arrow-down" size={20} color="#BDBDBD" />
          </View>

          <View style={styles.routePoint}>
            <View style={[styles.routeDot, { backgroundColor: '#F44336' }]} />
            <View style={styles.stationInfo}>
              <Text style={styles.stationName}>{item.route.destination.name}</Text>
              <View style={[styles.lineBadge, { backgroundColor: getLineColor(item.route.destination.line) }]}>
                <Text style={styles.lineBadgeText}>{item.route.destination.line.toUpperCase()}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.routeMetadata}>
          <View style={styles.metadataItem}>
            <Ionicons name="time-outline" size={16} color="#757575" />
            <Text style={styles.metadataText}>{item.route.travel_time_minutes} min</Text>
          </View>
          <View style={styles.metadataItem}>
            <Ionicons name="cash-outline" size={16} color="#757575" />
            <Text style={styles.metadataText}>₹{item.route.fare}</Text>
          </View>
          <View style={styles.metadataItem}>
            <Ionicons name="swap-horizontal-outline" size={16} color="#757575" />
            <Text style={styles.metadataText}>{item.route.interchanges.length}</Text>
          </View>
        </View>

        <Text style={styles.timestamp}>{formatDate(item.timestamp)}</Text>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(item.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={22} color="#F44336" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recent Routes</Text>
        {routes.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
        {routes.length === 0 && <View style={{ width: 40 }} />}
      </View>

      {routes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="time-outline" size={64} color="#E0E0E0" />
          <Text style={styles.emptyTitle}>No Recent Routes</Text>
          <Text style={styles.emptyText}>Your recently planned journeys will appear here</Text>
          <TouchableOpacity
            style={styles.planButton}
            onPress={() => router.push('/journey-planner')}
          >
            <Ionicons name="navigate" size={20} color="#FFFFFF" />
            <Text style={styles.planButtonText}>Plan Journey</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={routes}
          keyExtractor={(item) => item.id}
          renderItem={renderRoute}
          contentContainerStyle={styles.listContent}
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
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
  },
  routeCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  routeMain: {
    flex: 1,
  },
  routeStations: {
    marginBottom: 12,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  stationInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stationName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    flex: 1,
  },
  lineBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  lineBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  routeArrow: {
    marginLeft: 4,
    marginVertical: 4,
  },
  routeMetadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 8,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metadataText: {
    fontSize: 12,
    color: '#757575',
    marginLeft: 4,
  },
  timestamp: {
    fontSize: 11,
    color: '#9E9E9E',
  },
  deleteButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#424242',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 24,
  },
  planButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1976D2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  planButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
