import React, { useState, useLayoutEffect } from 'react';
import { ScrollView, View, Alert } from 'react-native';
import { useData } from '../context/DataContext';
import { DRIVING } from '../constants';
import { Field, Chips, Button } from '../components/UI';

export default function VehicleFormScreen({ navigation, route }) {
  const { vehicles, addVehicle, updateVehicle } = useData();
  const editId = route.params?.vehicleId;
  const existing = vehicles.find((v) => v.id === editId);

  const [f, setF] = useState({
    name: existing?.name || '',
    make: existing?.make || '',
    model: existing?.model || '',
    year: existing?.year ? String(existing.year) : '',
    plate: existing?.plate || '',
    odometer: existing ? String(existing.odometer) : '',
    avgDailyKm: existing?.avgDailyKm ? String(existing.avgDailyKm) : '30',
    driving: existing?.driving || 'mixed',
  });
  const [err, setErr] = useState({});
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  useLayoutEffect(() => {
    navigation.setOptions({ title: existing ? 'Edit Vehicle' : 'Add Vehicle' });
  }, [navigation, existing]);

  const save = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Give the vehicle a name';
    if (!existing && (f.odometer === '' || isNaN(Number(f.odometer)) || Number(f.odometer) < 0))
      e.odometer = 'Enter the current odometer reading in km';
    if (f.year && !/^\d{4}$/.test(f.year)) e.year = 'Use a 4-digit year';
    if (!f.avgDailyKm || isNaN(Number(f.avgDailyKm)) || Number(f.avgDailyKm) <= 0)
      e.avgDailyKm = 'Enter a number greater than 0';
    setErr(e);
    if (Object.keys(e).length) return;

    const data = {
      name: f.name.trim(),
      make: f.make.trim(),
      model: f.model.trim(),
      year: f.year,
      plate: f.plate.trim().toUpperCase(),
      avgDailyKm: Number(f.avgDailyKm),
      driving: f.driving,
    };
    if (existing) {
      updateVehicle(existing.id, data);
      navigation.goBack();
    } else {
      const id = addVehicle({ ...data, odometer: Number(f.odometer) });
      navigation.replace('VehicleDetail', { vehicleId: id });
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Field label="Nickname *" value={f.name} onChangeText={set('name')} placeholder="e.g. Daily Swift" error={err.name} />
      <View style={{ flexDirection: 'row' }}>
        <Field style={{ flex: 1, marginRight: 8 }} label="Make" value={f.make} onChangeText={set('make')} placeholder="Maruti" />
        <Field style={{ flex: 1 }} label="Model" value={f.model} onChangeText={set('model')} placeholder="Swift" />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <Field style={{ flex: 1, marginRight: 8 }} label="Year" value={f.year} onChangeText={set('year')} keyboardType="number-pad" maxLength={4} placeholder="2020" error={err.year} />
        <Field style={{ flex: 1 }} label="Plate number" value={f.plate} onChangeText={set('plate')} autoCapitalize="characters" placeholder="CG04AB1234" />
      </View>
      {!existing && (
        <Field label="Current odometer (km) *" value={f.odometer} onChangeText={set('odometer')} keyboardType="number-pad" error={err.odometer} />
      )}
      <Field
        label="Typical distance per day (km)"
        value={f.avgDailyKm}
        onChangeText={set('avgDailyKm')}
        keyboardType="decimal-pad"
        error={err.avgDailyKm}
      />
      <Chips
        label="Driving conditions"
        options={Object.entries(DRIVING).map(([key, d]) => ({ key, label: d.label }))}
        value={f.driving}
        onChange={set('driving')}
      />
      <Button title={existing ? 'Save changes' : 'Add vehicle'} onPress={save} style={{ marginTop: 6 }} />
    </ScrollView>
  );
}
