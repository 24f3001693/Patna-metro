import Constants from 'expo-constants';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

export interface Station {
  id: string;
  name: string;
  code: string;
  line: 'blue' | 'red';
  order: number;
  latitude: number;
  longitude: number;
  operational: boolean;
  interchange: boolean;
  amenities: string[];
  nearby_places: string[];
  distance_km?: number;
}

export interface RouteResponse {
  source: Station;
  destination: Station;
  stations: Station[];
  distance_km: number;
  travel_time_minutes: number;
  fare: number;
  interchanges: Array<{
    station: string;
    from_line: string;
    to_line: string;
  }>;
  instructions: string[];
}

export interface FareResponse {
  base_fare: number;
  tax: number;
  total: number;
  distance_km: number;
  user_type: string;
}

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${API_URL}/api`;
  }

  async getAllStations(): Promise<Station[]> {
    try {
      const response = await fetch(`${this.baseUrl}/stations`);
      if (!response.ok) throw new Error('Failed to fetch stations');
      return await response.json();
    } catch (error) {
      console.error('Error fetching stations:', error);
      throw error;
    }
  }

  async getStation(stationId: string): Promise<Station> {
    try {
      const response = await fetch(`${this.baseUrl}/stations/${stationId}`);
      if (!response.ok) throw new Error('Failed to fetch station');
      return await response.json();
    } catch (error) {
      console.error('Error fetching station:', error);
      throw error;
    }
  }

  async getStationsByLine(line: string): Promise<Station[]> {
    try {
      const response = await fetch(`${this.baseUrl}/stations/line/${line}`);
      if (!response.ok) throw new Error('Failed to fetch stations by line');
      return await response.json();
    } catch (error) {
      console.error('Error fetching stations by line:', error);
      throw error;
    }
  }

  async calculateRoute(sourceId: string, destinationId: string): Promise<RouteResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_id: sourceId, destination_id: destinationId }),
      });
      if (!response.ok) throw new Error('Failed to calculate route');
      return await response.json();
    } catch (error) {
      console.error('Error calculating route:', error);
      throw error;
    }
  }

  async calculateFare(sourceId: string, destinationId: string, userType: string = 'normal'): Promise<FareResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/fare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_id: sourceId, destination_id: destinationId, user_type: userType }),
      });
      if (!response.ok) throw new Error('Failed to calculate fare');
      return await response.json();
    } catch (error) {
      console.error('Error calculating fare:', error);
      throw error;
    }
  }

  async getNearbyStations(latitude: number, longitude: number, limit: number = 5): Promise<Station[]> {
    try {
      const response = await fetch(`${this.baseUrl}/nearby`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude, longitude, limit }),
      });
      if (!response.ok) throw new Error('Failed to fetch nearby stations');
      return await response.json();
    } catch (error) {
      console.error('Error fetching nearby stations:', error);
      throw error;
    }
  }

  async getMetroTimings() {
    try {
      const response = await fetch(`${this.baseUrl}/timings`);
      if (!response.ok) throw new Error('Failed to fetch timings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching timings:', error);
      throw error;
    }
  }

  async getEmergencyContacts() {
    try {
      const response = await fetch(`${this.baseUrl}/emergency`);
      if (!response.ok) throw new Error('Failed to fetch emergency contacts');
      return await response.json();
    } catch (error) {
      console.error('Error fetching emergency contacts:', error);
      throw error;
    }
  }
}

export default new ApiService();
