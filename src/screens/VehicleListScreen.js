import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useData } from '../context/DataContext';
import { analyze } from '../predict';
import { Card, ProgressBar } from '../components/UI';
import { colors, statusColor } from '../theme';

export default function VehicleListScreen({ navigation }) {
  const { vehicles, records, loaded } = useData();

  const data = useMemo(
    () => vehicles.map((v) => ({ v, a: analyze(v, records.filter((r) => r.vehicleId === v.id)) })),
    [vehicles, records]
  );
  const needAttention = data.filter((d) => d.a.attention > 0).length;

  if (!loaded) return <View style={s.center}><Text style={{ color: colors.muted }}>Loading…</Text></View>;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={data}
        keyExtractor={(d) => d.v.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        ListHeaderComponent={
          vehicles.length > 0 ? (
            <Text style={s.summary}>
              {vehicles.length} vehicle{vehicles.length > 1 ? 's' : ''} · {needAttention} need attention
            </Text>
          ) : null
        }
        ListEmptyComponent={
          <View style={s.center}>
            <Text style={s.emptyTitle}>Your garage is empty</Text>
            <Text style={s.emptyText}>Add a vehicle to start tracking service and get due-date predictions.</Text>
          </View>
        }
        renderItem={({ item: { v, a } }) => {
          const worstColor = statusColor(a.worst.status);
          return (
            <Card onPress={() => navigation.navigate('VehicleDetail', { vehicleId: v.id })}>
              <View style={s.row}>
                <Text style={s.name}>{v.name}</Text>
                <Text style={[s.score, { color: a.overall >= 60 ? colors.good : a.overall >= 30 ? colors.soon : colors.overdue }]}>
                  {a.overall}%
                </Text>
              </View>
              <Text style={s.sub}>
                {[v.make, v.model, v.year].filter(Boolean).join(' ')}{v.plate ? `  ·  ${v.plate}` : ''}
              </Text>
              <View style={{ marginVertical: 10 }}>
                <ProgressBar pct={a.overall} color={worstColor} />
              </View>
              <View style={s.row}>
                <Text style={s.sub}>{Number(v.odometer).toLocaleString()} km</Text>
                <Text style={[s.sub, { color: worstColor, fontWeight: '700' }]}>
                  {a.worst.status === 'good'
                    ? 'All components healthy'
                    : `${a.worst.label}: ${a.worst.daysLeft <= 0 ? 'overdue' : `due in ~${a.worst.daysLeft}d`}`}
                </Text>
              </View>
            </Card>
          );
        }}
      />
      <TouchableOpacity style={s.fab} onPress={() => navigation.navigate('VehicleForm')}>
        <Text style={s.fabText}>+ Add vehicle</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 40, marginTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 6 },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center' },
  summary: { fontSize: 13, color: colors.muted, marginBottom: 12, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 17, fontWeight: '800', color: colors.text },
  score: { fontSize: 20, fontWeight: '800' },
  sub: { fontSize: 13, color: colors.muted },
  fab: {
    position: 'absolute', right: 16, bottom: 24, backgroundColor: colors.accent,
    paddingHorizontal: 20, paddingVertical: 14, borderRadius: 30, elevation: 4,
  },
  fabText: { color: '#1b1200', fontWeight: '800', fontSize: 15 },
});
