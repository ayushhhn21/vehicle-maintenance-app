import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Modal, Alert, StyleSheet } from 'react-native';
import { useData } from '../context/DataContext';
import { analyze } from '../predict';
import { typeLabel } from '../constants';
import { Card, Button, Field } from '../components/UI';
import HealthCard from '../components/HealthCard';
import { colors } from '../theme';

export default function VehicleDetailScreen({ navigation, route }) {
  const { vehicles, records, deleteVehicle, deleteRecord, updateOdometer } = useData();
  const vehicle = vehicles.find((v) => v.id === route.params.vehicleId);
  const myRecords = useMemo(
    () => records.filter((r) => r.vehicleId === route.params.vehicleId).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [records, route.params.vehicleId]
  );
  const a = useMemo(() => (vehicle ? analyze(vehicle, myRecords) : null), [vehicle, myRecords]);

  const [odoOpen, setOdoOpen] = useState(false);
  const [odoVal, setOdoVal] = useState('');
  const [odoErr, setOdoErr] = useState('');

  if (!vehicle) return null;

  const saveOdo = () => {
    const km = Number(odoVal);
    if (odoVal === '' || isNaN(km) || km < vehicle.odometer) {
      setOdoErr(`Enter a value of at least ${vehicle.odometer} km`);
      return;
    }
    updateOdometer(vehicle.id, km);
    setOdoOpen(false);
    setOdoVal('');
    setOdoErr('');
  };

  const confirmDeleteVehicle = () =>
    Alert.alert('Delete vehicle?', 'This also removes all of its service records.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          navigation.goBack();
          deleteVehicle(vehicle.id);
        },
      },
    ]);

  const confirmDeleteRecord = (r) =>
    Alert.alert('Delete this record?', `${typeLabel(r.type)} on ${r.date}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteRecord(r.id) },
    ]);

  const totalSpent = myRecords.reduce((s, r) => s + (Number(r.cost) || 0), 0);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {/* Summary */}
      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
        <Text style={s.hName}>{vehicle.name}</Text>
        <Text style={s.hSub}>
          {[vehicle.make, vehicle.model, vehicle.year].filter(Boolean).join(' ')}{vehicle.plate ? `  ·  ${vehicle.plate}` : ''}
        </Text>
        <View style={s.statRow}>
          <Stat label="Odometer" value={`${Number(vehicle.odometer).toLocaleString()} km`} />
          <Stat label="Overall health" value={`${a.overall}%`} />
          <Stat label="Needs attention" value={String(a.attention)} />
        </View>
        <Text style={s.hSub}>
          Driving about {a.rate.toFixed(1)} km/day ({a.rateSource})
        </Text>
      </Card>

      <View style={s.btnRow}>
        <Button title="Update odometer" onPress={() => { setOdoVal(String(vehicle.odometer)); setOdoOpen(true); }} style={{ flex: 1, marginRight: 8 }} />
        <Button title="Edit" variant="outline" onPress={() => navigation.navigate('VehicleForm', { vehicleId: vehicle.id })} style={{ marginRight: 8, paddingHorizontal: 18 }} />
        <Button title="Delete" variant="danger" onPress={confirmDeleteVehicle} style={{ paddingHorizontal: 18 }} />
      </View>

      {/* Predictions */}
      <Text style={s.section}>Predicted maintenance</Text>
      {a.items.map((item) => (
        <HealthCard
          key={item.key}
          item={item}
          onPress={() => navigation.navigate('RecordForm', { vehicleId: vehicle.id, presetType: item.key })}
        />
      ))}
      <Text style={s.hint}>Tap a component to log a service for it.</Text>

      {/* History */}
      <View style={s.histHead}>
        <Text style={s.section}>Service history</Text>
        <Text style={s.hint}>Total spent: ₹{totalSpent.toLocaleString()}</Text>
      </View>
      {myRecords.length === 0 && <Text style={s.hint}>No services logged yet.</Text>}
      {myRecords.map((r) => (
        <Card key={r.id}>
          <View style={s.row}>
            <Text style={s.rTitle}>{typeLabel(r.type)}</Text>
            <Text style={s.rCost}>{r.cost ? `₹${Number(r.cost).toLocaleString()}` : ''}</Text>
          </View>
          <Text style={s.rMeta}>{r.date}  ·  {Number(r.odometer).toLocaleString()} km{r.shop ? `  ·  ${r.shop}` : ''}</Text>
          {!!r.notes && <Text style={s.rMeta}>{r.notes}</Text>}
          <View style={[s.btnRow, { marginTop: 10, marginBottom: 0 }]}>
            <Button title="Edit" variant="outline" onPress={() => navigation.navigate('RecordForm', { vehicleId: vehicle.id, recordId: r.id })} style={{ flex: 1, marginRight: 8, paddingVertical: 8 }} />
            <Button title="Delete" variant="danger" onPress={() => confirmDeleteRecord(r)} style={{ flex: 1, paddingVertical: 8 }} />
          </View>
        </Card>
      ))}
      <Button title="+ Add service record" onPress={() => navigation.navigate('RecordForm', { vehicleId: vehicle.id })} style={{ marginTop: 8 }} />

      {/* Odometer modal */}
      <Modal visible={odoOpen} transparent animationType="fade" onRequestClose={() => setOdoOpen(false)}>
        <View style={s.modalBg}>
          <View style={s.modal}>
            <Text style={s.mTitle}>Update odometer</Text>
            <Field label="Current reading (km)" value={odoVal} onChangeText={setOdoVal} keyboardType="number-pad" error={odoErr} />
            <View style={s.btnRow}>
              <Button title="Cancel" variant="outline" onPress={() => { setOdoOpen(false); setOdoErr(''); }} style={{ flex: 1, marginRight: 8 }} />
              <Button title="Save" onPress={saveOdo} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const Stat = ({ label, value }) => (
  <View style={{ flex: 1 }}>
    <Text style={s.statVal}>{value}</Text>
    <Text style={s.statLabel}>{label}</Text>
  </View>
);

const s = StyleSheet.create({
  hName: { color: '#fff', fontSize: 22, fontWeight: '800' },
  hSub: { color: '#B9D2CF', fontSize: 13, marginTop: 3 },
  statRow: { flexDirection: 'row', marginVertical: 14 },
  statVal: { color: '#fff', fontSize: 17, fontWeight: '800' },
  statLabel: { color: '#B9D2CF', fontSize: 12, marginTop: 2 },
  btnRow: { flexDirection: 'row', marginBottom: 16 },
  section: { fontSize: 17, fontWeight: '800', color: colors.text, marginBottom: 10, marginTop: 6 },
  hint: { fontSize: 12, color: colors.muted, marginBottom: 12 },
  histHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  rCost: { fontSize: 15, fontWeight: '700', color: colors.primary },
  rMeta: { fontSize: 12, color: colors.muted, marginTop: 3 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  modal: { backgroundColor: '#fff', borderRadius: 14, padding: 18 },
  mTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14, color: colors.text },
});
