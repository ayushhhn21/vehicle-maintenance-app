import React, { useState, useLayoutEffect } from 'react';
import { ScrollView } from 'react-native';
import { useData } from '../context/DataContext';
import { ALL_TYPES } from '../constants';
import { parseDate, todayStr } from '../predict';
import { Field, Chips, Button } from '../components/UI';

export default function RecordFormScreen({ navigation, route }) {
  const { vehicles, records, addRecord, updateRecord } = useData();
  const { vehicleId, recordId, presetType } = route.params;
  const vehicle = vehicles.find((v) => v.id === vehicleId);
  const existing = records.find((r) => r.id === recordId);

  const [f, setF] = useState({
    type: existing?.type || presetType || 'oil',
    date: existing?.date || todayStr(),
    odometer: existing ? String(existing.odometer) : String(vehicle?.odometer ?? ''),
    cost: existing?.cost ? String(existing.cost) : '',
    shop: existing?.shop || '',
    notes: existing?.notes || '',
  });
  const [err, setErr] = useState({});
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  useLayoutEffect(() => {
    navigation.setOptions({ title: existing ? 'Edit Service' : 'Log Service' });
  }, [navigation, existing]);

  const save = () => {
    const e = {};
    if (!parseDate(f.date)) e.date = 'Use the format YYYY-MM-DD';
    if (f.odometer === '' || isNaN(Number(f.odometer)) || Number(f.odometer) < 0) e.odometer = 'Enter the odometer reading in km';
    if (f.cost && isNaN(Number(f.cost))) e.cost = 'Enter a number';
    setErr(e);
    if (Object.keys(e).length) return;

    const data = {
      vehicleId,
      type: f.type,
      date: f.date,
      odometer: Number(f.odometer),
      cost: f.cost ? Number(f.cost) : 0,
      shop: f.shop.trim(),
      notes: f.notes.trim(),
    };
    existing ? updateRecord(existing.id, data) : addRecord(data);
    navigation.goBack();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Chips label="What was serviced?" options={ALL_TYPES} value={f.type} onChange={set('type')} />
      <Field label="Date (YYYY-MM-DD)" value={f.date} onChangeText={set('date')} placeholder="2026-12-14" error={err.date} />
      <Field label="Odometer at service (km)" value={f.odometer} onChangeText={set('odometer')} keyboardType="number-pad" error={err.odometer} />
      <Field label="Cost (₹)" value={f.cost} onChangeText={set('cost')} keyboardType="decimal-pad" error={err.cost} />
      <Field label="Garage / mechanic" value={f.shop} onChangeText={set('shop')} />
      <Field label="Notes" value={f.notes} onChangeText={set('notes')} multiline />
      <Button title={existing ? 'Save changes' : 'Save record'} onPress={save} />
    </ScrollView>
  );
}
