import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useCustomer } from '../context/CustomerContext';
import { shared, colors } from '../styles';
import { Badge, formatDate } from '../components/common';

export default function TicketHistory({ navigation }) {
  const { ticketHistory, activeTicket } = useCustomer();

  const sorted = [...(ticketHistory || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <ScrollView style={shared.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={[shared.sectionTitle, { fontSize: 16, marginBottom: 16 }]}>
        My Tickets ({sorted.length})
      </Text>

      {sorted.length === 0 ? (
        <View style={{ alignItems: 'center', padding: 40 }}>
          <Text style={{ color: colors.textMuted, fontSize: 14, marginBottom: 20, textAlign: 'center' }}>
            You haven't submitted any tickets yet.
          </Text>
          <TouchableOpacity
            style={[shared.btn, shared.btnPrimary, { paddingHorizontal: 28 }]}
            onPress={() => navigation.navigate('SubmitTicket')}
          >
            <Text style={shared.btnText}>Submit a Request</Text>
          </TouchableOpacity>
        </View>
      ) : sorted.map(t => (
        <TouchableOpacity
          key={t.id}
          style={[shared.card, activeTicket?.id === t.id && styles.active]}
          onPress={() => navigation.navigate('TicketStatus')}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>
              #{t.id.slice(0, 8)}
            </Text>
            <Badge value={t.status} />
          </View>

          <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 8 }} numberOfLines={2}>
            {t.issue}
          </Text>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
            <Badge value={t.category} />
            <Badge value={t.priority} />
          </View>

          <Text style={{ fontSize: 11, color: colors.textMuted }}>
            Submitted {formatDate(t.createdAt)}
          </Text>

          {t.resolvedAt && (
            <Text style={{ fontSize: 11, color: colors.success, marginTop: 2 }}>
              Resolved {formatDate(t.resolvedAt)}
            </Text>
          )}
        </TouchableOpacity>
      ))}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  active: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
});
