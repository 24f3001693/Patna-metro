import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RouteResponse } from '../services/api';

interface RecentRoute {
  id: string;
  route: RouteResponse;
  timestamp: number;
}

interface RecentRoutesState {
  routes: RecentRoute[];
  addRoute: (route: RouteResponse) => Promise<void>;
  loadRoutes: () => Promise<void>;
  clearRoutes: () => Promise<void>;
  deleteRoute: (id: string) => Promise<void>;
}

const STORAGE_KEY = '@patna_metro_recent_routes';
const MAX_ROUTES = 10;

export const useRecentRoutesStore = create<RecentRoutesState>((set, get) => ({
  routes: [],

  addRoute: async (route: RouteResponse) => {
    try {
      const currentRoutes = get().routes;
      
      // Check if route already exists
      const existingIndex = currentRoutes.findIndex(
        (r) => r.route.source.id === route.source.id && r.route.destination.id === route.destination.id
      );

      let newRoutes: RecentRoute[];
      
      if (existingIndex >= 0) {
        // Update timestamp of existing route
        newRoutes = [...currentRoutes];
        newRoutes[existingIndex] = {
          ...newRoutes[existingIndex],
          timestamp: Date.now(),
        };
      } else {
        // Add new route
        const newRoute: RecentRoute = {
          id: `${route.source.id}-${route.destination.id}-${Date.now()}`,
          route,
          timestamp: Date.now(),
        };
        newRoutes = [newRoute, ...currentRoutes];
      }

      // Sort by timestamp (most recent first) and limit
      newRoutes = newRoutes
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, MAX_ROUTES);

      set({ routes: newRoutes });
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newRoutes));
    } catch (error) {
      console.error('Error adding route:', error);
    }
  },

  loadRoutes: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const routes = JSON.parse(stored);
        set({ routes });
      }
    } catch (error) {
      console.error('Error loading routes:', error);
    }
  },

  clearRoutes: async () => {
    try {
      set({ routes: [] });
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing routes:', error);
    }
  },

  deleteRoute: async (id: string) => {
    try {
      const currentRoutes = get().routes;
      const newRoutes = currentRoutes.filter((r) => r.id !== id);
      set({ routes: newRoutes });
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newRoutes));
    } catch (error) {
      console.error('Error deleting route:', error);
    }
  },
}));
