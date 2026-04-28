import React from 'react';
import { View, Text } from 'react-native';
import { shared, statusColor, statusBg } from '../styles';

export function Badge({ value }) {
  const color = statusColor[value] || '#555';
  const bg = statusBg[value] || '#f2f3f4';
  return (
    <View style={[shared.badge, { backgroundColor: bg }]}>
      <Text style={[shared.badgeText, { color }]}>{value?.replace('_', ' ')}</Text>
    </View>
  );
}

export function FieldRow({ label, value, children }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={shared.label}>{label}</Text>
      {children || <Text style={shared.value}>{value ?? '—'}</Text>}
    </View>
  );
}

export function Divider() {
  return <View style={shared.divider} />;
}

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(iso) {
  if (!iso) return 'never';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 10) return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}
