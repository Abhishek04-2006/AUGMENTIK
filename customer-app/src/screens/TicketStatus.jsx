import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useCustomer } from '../context/CustomerContext';
import { shared, colors, statusColor, statusBg } from '../styles';
import { Badge, FieldRow, Divider, formatDate } from '../components/common';

const STATUS_STEPS = ['open', 'assigned', 'in_progress', 'resolved', 'closed'];

function StatusTracker({ status }) {
  const currentIdx = STATUS_STEPS.indexOf(status);
  return (
    <View style={styles.tracker}>
      {STATUS_STEPS.map((step, i) => {
        const done = i <= currentIdx;
        return (
          <React.Fragment key={step}>
            <View style={styles.stepWrap}>
              <View style={[styles.stepDot, done && { backgroundColor: colors.primary }]}>
                {done && <Text style={styles.stepCheck}>✓</Text>}
              </View>
              <Text style={[styles.stepLabel, done && { color: colors.primary, fontWeight: '600' }]}>
                {step.replace('_', ' ')}
              </Text>
            </View>
            {i < STATUS_STEPS.length - 1 && (
              <View style={[styles.stepLine, i < currentIdx && { backgroundColor: colors.primary }]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

export default function TicketStatus({ navigation }) {
  const { activeTicket, connected } = useCustomer();

  if (!activeTicket) {
    return (
      <View style={[shared.screen, { justifyContent: 'center', alignItems: 'center', padding: 30 }]}>
        <Text style={{ color: colors.textMuted, fontSize: 15, marginBottom: 20, textAlign: 'center' }}>
          No active ticket. Submit a support request to track its status here.
        </Text>
        <TouchableOpacity
          style={[shared.btn, shared.btnPrimary, { paddingHorizontal: 28 }]}
          onPress={() => navigation.navigate('SubmitTicket')}
        >
          <Text style={shared.btnText}>Submit a Request</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const t = activeTicket;
  const isResolved = t.status === 'resolved' || t.status === 'closed';

  return (
    <ScrollView style={shared.screen} contentContainerStyle={{ padding: 16 }}>
      <View style={[shared.card, { marginBottom: 16 }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>
            Ticket #{t.id.slice(0, 8)}
          </Text>
          <Badge value={t.status} />
        </View>

        <StatusTracker status={t.status} />
      </View>

      <View style={shared.card}>
        <FieldRow label="Category" >
          <Badge value={t.category} />
        </FieldRow>
        <Divider />
        <FieldRow label="Priority">
          <Badge value={t.priority} />
        </FieldRow>
        <Divider />
        <FieldRow label="Issue" value={t.issue} />
        <Divider />
        <FieldRow label="Submitted" value={formatDate(t.createdAt)} />
        {t.assignedAgent && (
          <>
            <Divider />
            <FieldRow label="Assigned Agent" value="An agent has been assigned" />
          </>
        )}
        {isResolved && t.resolvedAt && (
          <>
            <Divider />
            <FieldRow label="Resolved At" value={formatDate(t.resolvedAt)} />
          </>
        )}
        {t.resolutionNote && (
          <>
            <Divider />
            <FieldRow label="Resolution Note" value={t.resolutionNote} />
          </>
        )}
      </View>

      <Text style={[shared.sectionTitle, { marginTop: 16 }]}>History</Text>
      <View style={shared.card}>
        {[...t.history].reverse().map((h, i) => (
          <View key={i} style={{ paddingVertical: 8, borderBottomWidth: i < t.history.length - 1 ? 1 : 0, borderBottomColor: colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge value={h.status} />
              <Text style={{ fontSize: 11, color: colors.textMuted }}>{formatDate(h.timestamp)}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tracker: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  stepWrap: { alignItems: 'center' },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCheck: { color: '#fff', fontSize: 11, fontWeight: '700' },
  stepLabel: { fontSize: 9, color: colors.textMuted, marginTop: 3, textTransform: 'capitalize', textAlign: 'center', maxWidth: 52 },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.border, minWidth: 8, marginBottom: 14 },
});
