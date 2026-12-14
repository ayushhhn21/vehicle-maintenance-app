import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, ProgressBar } from './UI';
import { colors, statusColor, statusLabel } from '../theme';

export default function HealthCard({ item, onPress }) {
  const c = statusColor(item.status);
  let when;
  if (item.daysLeft <= 0) when = `Overdue by ${Math.abs(item.daysLeft)} day(s)`;
  else when = `Due in ~${item.daysLeft} day(s) · ${item.dueDate}`;

  return (
    <Card onPress={onPress}>
      <View style={s.row}>
        <Text style={s.title}>{item.icon}  {item.label}</Text>
        <Text style={[s.badge, { color: c }]}>{statusLabel(item.status)}</Text>
      </View>
      <View style={{ marginVertical: 8 }}>
        <ProgressBar pct={item.health} color={c} />
      </View>
      <View style={s.row}>
        <Text style={s.meta}>{item.health}% life left</Text>
        <Text style={[s.meta, { color: c, fontWeight: '700' }]}>{when}</Text>
      </View>
      <Text style={s.small}>
        {item.lastService
          ? `Last serviced ${item.lastService.date} at ${item.lastService.odometer} km`
          : 'No service logged yet, counting from when tracking started'}
        {'  ·  '}limited by {item.limitedBy}
      </Text>
    </Card>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text, flexShrink: 1 },
  badge: { fontSize: 12, fontWeight: '700' },
  meta: { fontSize: 12, color: colors.muted },
  small: { fontSize: 11, color: colors.muted, marginTop: 6 },
});
