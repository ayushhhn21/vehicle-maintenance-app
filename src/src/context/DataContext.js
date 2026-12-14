import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { todayStr } from '../predict';

const KEY = '@vpm_data_v1';
const Ctx = createContext(null);

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function DataProvider({ children }) {
  const [vehicles, setVehicles] = useState([]);
  const [records, setRecords] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // READ: load saved data once on start
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const d = JSON.parse(raw);
          setVehicles(d.vehicles || []);
          setRecords(d.records || []);
        }
      } catch (e) {
        console.warn('Load failed', e);
      }
      setLoaded(true);
    })();
  }, []);

  // Persist every change
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ vehicles, records })).catch((e) => console.warn('Save failed', e));
  }, [vehicles, records, loaded]);

  // Raise vehicle odometer if a newer/higher reading arrives
  const bumpOdometer = (list, vehicleId, km, date) =>
    list.map((v) =>
      v.id === vehicleId && km > v.odometer
        ? { ...v, odometer: km, odometerLogs: [...(v.odometerLogs || []), { date, km }] }
        : v
    );

  /* ---------- Vehicles ---------- */
  const addVehicle = useCallback((data) => {
    const km = Number(data.odometer);
    const v = {
      id: uid(),
      ...data,
      odometer: km,
      baseKm: km,
      baseDate: todayStr(),
      odometerLogs: [{ date: todayStr(), km }],
    };
    setVehicles((prev) => [v, ...prev]);
    return v.id;
  }, []);

  const updateVehicle = useCallback((id, data) => {
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...data } : v)));
  }, []);

  const deleteVehicle = useCallback((id) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    setRecords((prev) => prev.filter((r) => r.vehicleId !== id));
  }, []);

  const updateOdometer = useCallback((id, km) => {
    setVehicles((prev) => bumpOdometer(prev, id, Number(km), todayStr()));
  }, []);

  /* ---------- Service records ---------- */
  const addRecord = useCallback((data) => {
    const r = { id: uid(), ...data };
    setRecords((prev) => [r, ...prev]);
    if (r.odometer) setVehicles((prev) => bumpOdometer(prev, r.vehicleId, Number(r.odometer), r.date));
  }, []);

  const updateRecord = useCallback((id, data) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, ...data } : r)));
    if (data.odometer) setVehicles((prev) => bumpOdometer(prev, data.vehicleId, Number(data.odometer), data.date));
  }, []);

  const deleteRecord = useCallback((id) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return (
    <Ctx.Provider
      value={{
        loaded, vehicles, records,
        addVehicle, updateVehicle, deleteVehicle, updateOdometer,
        addRecord, updateRecord, deleteRecord,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useData = () => useContext(Ctx);
