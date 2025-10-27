import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ApiService from '../services/api';

export default function HelpScreen() {
  const [contacts, setContacts] = useState<any>(null);
  const [timings, setTimings] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [emergencyContacts, metroTimings] = await Promise.all([
        ApiService.getEmergencyContacts(),
        ApiService.getMetroTimings(),
      ]);
      setContacts(emergencyContacts);
      setTimings(metroTimings);
    } catch (error) {
      console.error('Error loading help data:', error);
    }
  };

  const makeCall = (number: string, title: string) => {
    Alert.alert(
      `Call ${title}`,
      `Do you want to call ${number}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => Linking.openURL(`tel:${number}`) },
      ]
    );
  };

  const contactItems = [
    {
      title: 'Metro Helpline',
      number: contacts?.metro_helpline,
      icon: 'call',
      color: '#1976D2',
      description: 'General queries and assistance',
    },
    {
      title: 'Metro Security',
      number: contacts?.metro_security,
      icon: 'shield-checkmark',
      color: '#4CAF50',
      description: 'Security concerns',
    },
    {
      title: 'Lost & Found',
      number: contacts?.lost_and_found,
      icon: 'search',
      color: '#FF9800',
      description: 'Report lost items',
    },
    {
      title: 'Police',
      number: contacts?.police,
      icon: 'warning',
      color: '#F44336',
      description: 'Emergency police assistance',
    },
    {
      title: 'Ambulance',
      number: contacts?.ambulance,
      icon: 'medical',
      color: '#E91E63',
      description: 'Medical emergency',
    },
    {
      title: 'Fire',
      number: contacts?.fire,
      icon: 'flame',
      color: '#FF5722',
      description: 'Fire emergency',
    },
  ];

  const safetyGuidelines = [
    'Stand behind the yellow line while waiting for the metro',
    'Do not lean on metro doors',
    'Keep your belongings close and secure',
    'Follow the instructions of metro staff',
    'Use the emergency alarm in case of danger',
    'Do not carry flammable or hazardous materials',
    'Give priority to elderly and differently-abled passengers',
    'Keep stations and trains clean',
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Emergency</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* SOS Banner */}
        <TouchableOpacity
          style={styles.sosButton}
          onPress={() => contacts?.metro_helpline && makeCall(contacts.metro_helpline, 'Metro Helpline')}
        >
          <View style={styles.sosIcon}>
            <Ionicons name="alert-circle" size={32} color="#FFFFFF" />
          </View>
          <View style={styles.sosContent}>
            <Text style={styles.sosTitle}>Emergency SOS</Text>
            <Text style={styles.sosSubtitle}>Tap to call Metro Helpline immediately</Text>
          </View>
        </TouchableOpacity>

        {/* Operating Hours */}
        {timings && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="time-outline" size={24} color="#1976D2" />
              <Text style={styles.cardTitle}>Operating Hours</Text>
            </View>
            <View style={styles.timingRow}>
              <Text style={styles.timingLabel}>Start Time:</Text>
              <Text style={styles.timingValue}>{timings.operating_hours.start}</Text>
            </View>
            <View style={styles.timingRow}>
              <Text style={styles.timingLabel}>End Time:</Text>
              <Text style={styles.timingValue}>{timings.operating_hours.end}</Text>
            </View>
            <View style={styles.timingRow}>
              <Text style={styles.timingLabel}>Frequency:</Text>
              <Text style={styles.timingValue}>{timings.frequency}</Text>
            </View>
            <View style={styles.timingRow}>
              <Text style={styles.timingLabel}>Days:</Text>
              <Text style={styles.timingValue}>{timings.days}</Text>
            </View>
          </View>
        )}

        {/* Emergency Contacts */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="call-outline" size={24} color="#1976D2" />
            <Text style={styles.cardTitle}>Emergency Contacts</Text>
          </View>
          <View style={styles.contactsGrid}>
            {contactItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.contactItem}
                onPress={() => item.number && makeCall(item.number, item.title)}
                activeOpacity={0.7}
              >
                <View style={[styles.contactIcon, { backgroundColor: `${item.color}20` }]}>
                  <Ionicons name={item.icon as any} size={24} color={item.color} />
                </View>
                <Text style={styles.contactTitle}>{item.title}</Text>
                <Text style={styles.contactNumber}>{item.number}</Text>
                <Text style={styles.contactDescription}>{item.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Safety Guidelines */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="shield-checkmark-outline" size={24} color="#1976D2" />
            <Text style={styles.cardTitle}>Safety Guidelines</Text>
          </View>
          {safetyGuidelines.map((guideline, index) => (
            <View key={index} style={styles.guidelineItem}>
              <View style={styles.guidelineBullet}>
                <Ionicons name="checkmark" size={16} color="#4CAF50" />
              </View>
              <Text style={styles.guidelineText}>{guideline}</Text>
            </View>
          ))}
        </View>

        {/* FAQ Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="help-circle-outline" size={24} color="#1976D2" />
            <Text style={styles.cardTitle}>Frequently Asked Questions</Text>
          </View>
          
          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>How do I get a metro card?</Text>
            <Text style={styles.faqAnswer}>
              Metro cards are available at all operational stations. Visit the ticket counter to purchase and recharge your card.
            </Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>What items are prohibited?</Text>
            <Text style={styles.faqAnswer}>
              Flammable materials, sharp objects, large luggage, pets (except service animals), and alcohol are not allowed.
            </Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>Is there parking available?</Text>
            <Text style={styles.faqAnswer}>
              Yes, parking facilities are available at major stations. Check station details for availability.
            </Text>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>Patna Metro Rail Corporation</Text>
          <Text style={styles.footerText}>Building modern, efficient, and sustainable public transport for Patna</Text>
          <Text style={styles.footerVersion}>App Version 1.0</Text>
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
  content: {
    flex: 1,
  },
  sosButton: {
    flexDirection: 'row',
    backgroundColor: '#F44336',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#F44336',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  sosIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  sosContent: {
    flex: 1,
  },
  sosTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sosSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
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
    paddingVertical: 8,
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
  contactsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  contactItem: {
    width: '48%',
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    margin: 6,
    alignItems: 'center',
  },
  contactIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
    textAlign: 'center',
  },
  contactNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1976D2',
    marginBottom: 4,
  },
  contactDescription: {
    fontSize: 11,
    color: '#757575',
    textAlign: 'center',
  },
  guidelineItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  guidelineBullet: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  guidelineText: {
    flex: 1,
    fontSize: 14,
    color: '#424242',
    lineHeight: 20,
  },
  faqItem: {
    marginBottom: 16,
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 6,
  },
  faqAnswer: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    padding: 24,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 8,
  },
  footerText: {
    fontSize: 13,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 12,
  },
  footerVersion: {
    fontSize: 11,
    color: '#9E9E9E',
  },
});
