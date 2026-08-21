import { Text, StyleSheet, View, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

type Lead = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  createdAt?: string;
};

const SERVER_URL = 'https://uncapped-decoy-encrust.ngrok-free.dev';

export default function LeadScreen() {
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    // Load existing leads
    fetch(`${SERVER_URL}/api/leads`)
      .then((response) => response.json())
      .then((data) => {
        setLeads(data);
      })
      .catch((error) => {
        console.error('Error fetching leads:', error);
      });

    // Connect to Socket.IO
    const socket = io(SERVER_URL,{
      transports: [ "websocket"],
      forceNew: true,
      reconnection: true,
    });

    socket.on('connect', () => {
      console.log(
        'Connected to server via Socket.IO:',
        socket.id
      );
    });

    // Listen for new leads
    socket.on('new-lead', (lead: Lead) => {
      console.log('New lead received:', lead);

      setLeads((currentLeads) => {
        // Prevent duplicate leads
        if (
          currentLeads.some(
            (existingLead) => existingLead._id === lead._id
          )
        ) {
          return currentLeads;
        }

        return [lead, ...currentLeads];
      });
    });

    socket.on('connect_error', (error) => {
      console.error(
        'Socket connection error:',
        error.message
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lead Screen</Text>

      <ScrollView
        style={styles.leadsScroll}
        contentContainerStyle={styles.leadsContent}
        showsVerticalScrollIndicator={true}
      >
        {leads.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              No leads available
            </Text>

            <Text style={styles.emptyDescription}>
              New leads will appear here automatically.
            </Text>
          </View>
        ) : (
          leads.map((lead) => (
            <View
              key={lead._id}
              style={styles.leadCard}
            >
              <Text style={styles.leadName}>
                {lead.name}
              </Text>

              <Text style={styles.emptyDescription}>
                {lead.email}
              </Text>

              <Text style={styles.emptyDescription}>
                {lead.phone}
              </Text>

              {lead.createdAt && (
                <Text style={styles.emptyDescription}>
                  {new Date(
                    lead.createdAt
                  ).toLocaleString()}
                </Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: 64,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  title: {
    fontSize: 50,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: '#0F172A',
    marginBottom: 16,
  },

  leadsScroll: {
    flex: 1,
    width: '100%',
  },

  leadsContent: {
    width: '100%',
    paddingBottom: 30,
    alignItems: 'center',
  },

  emptyState: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },

  leadCard: {
    width: '100%',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },

  leadName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: '#1E293B',
    textAlign: 'center',
  },

  emptyDescription: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
    textAlign: 'center',
  },
});