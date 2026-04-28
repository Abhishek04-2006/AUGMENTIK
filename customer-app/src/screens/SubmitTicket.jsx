import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Platform, KeyboardAvoidingView, Alert,
} from 'react-native';
import { useCustomer } from '../context/CustomerContext';
import { shared, colors } from '../styles';

const CATEGORIES = [
  { value: 'billing',   label: 'Billing' },
  { value: 'technical', label: 'Technical' },
  { value: 'general',   label: 'General' },
  { value: 'sales',     label: 'Sales' },
];

const PRIORITIES = [
  { value: 'low',    label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high',   label: 'High' },
];

export default function SubmitTicket({ navigation }) {
  const { submitTicket, connected } = useCustomer();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('medium');
  const [issue, setIssue] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const e = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!email.trim() || !email.includes('@')) e.email = 'Valid email is required';
    if (!issue.trim() || issue.trim().length < 10) e.issue = 'Describe the issue (min 10 chars)';
    return e;
  }

  function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});
    setSubmitting(true);

    submitTicket({ customerName: name.trim(), customerEmail: email.trim(), category, issue: issue.trim(), priority });

    // Navigate to status after short delay to allow ticket:created event
    setTimeout(() => {
      setSubmitting(false);
      navigation.navigate('TicketStatus');
    }, 600);
  }

  return (
    <KeyboardAvoidingView
      style={shared.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={shared.container}
        contentContainerStyle={{ paddingVertical: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {!connected && (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineText}>⚠ Not connected to server</Text>
          </View>
        )}

        <Text style={[shared.sectionTitle, { fontSize: 16, marginBottom: 20 }]}>Submit Support Request</Text>

        <Text style={shared.label}>Your Name</Text>
        <TextInput
          id="input-name"
          style={[shared.input, errors.name && shared.inputError]}
          placeholder="John Smith"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        {errors.name && <Text style={shared.errorText}>{errors.name}</Text>}

        <Text style={shared.label}>Email Address</Text>
        <TextInput
          id="input-email"
          style={[shared.input, errors.email && shared.inputError]}
          placeholder="john@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email && <Text style={shared.errorText}>{errors.email}</Text>}

        <Text style={shared.label}>Category</Text>
        <View style={styles.chipRow}>
          {CATEGORIES.map(c => (
            <TouchableOpacity
              key={c.value}
              id={`cat-${c.value}`}
              style={[styles.chip, category === c.value && styles.chipActive]}
              onPress={() => setCategory(c.value)}
            >
              <Text style={[styles.chipText, category === c.value && styles.chipTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[shared.label, { marginTop: 4 }]}>Priority</Text>
        <View style={styles.chipRow}>
          {PRIORITIES.map(p => (
            <TouchableOpacity
              key={p.value}
              id={`pri-${p.value}`}
              style={[styles.chip, priority === p.value && styles.chipActive]}
              onPress={() => setPriority(p.value)}
            >
              <Text style={[styles.chipText, priority === p.value && styles.chipTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[shared.label, { marginTop: 4 }]}>Describe Your Issue</Text>
        <TextInput
          id="input-issue"
          style={[shared.input, { height: 120, textAlignVertical: 'top' }, errors.issue && shared.inputError]}
          placeholder="Please describe your issue in detail..."
          value={issue}
          onChangeText={setIssue}
          multiline
          numberOfLines={5}
        />
        {errors.issue && <Text style={shared.errorText}>{errors.issue}</Text>}

        <TouchableOpacity
          id="btn-submit"
          style={[shared.btn, shared.btnPrimary, (!connected || submitting) && { opacity: 0.6 }, { marginTop: 8 }]}
          onPress={handleSubmit}
          disabled={!connected || submitting}
        >
          <Text style={shared.btnText}>{submitting ? 'Submitting...' : 'Submit Request'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[shared.btn, shared.btnSecondary, { marginTop: 10 }]}
          onPress={() => navigation.navigate('TicketHistory')}
        >
          <Text style={shared.btnSecondaryText}>View My Tickets</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  offlineBanner: {
    backgroundColor: '#fdecea',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e74c3c',
  },
  offlineText: { color: '#c0392b', fontSize: 13, fontWeight: '500' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: '#eaf3fb' },
  chipText: { fontSize: 13, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '600' },
});
