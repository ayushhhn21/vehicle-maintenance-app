import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme';

export function Card({ children, style, onPress }) {
  const Wrap = onPress ? TouchableOpacity : View;
  return (
    <Wrap style={[s.card, style]} onPress={onPress} activeOpacity={0.8}>
      {children}
    </Wrap>
  );
}

export function Button({ title, onPress, variant = 'primary', style }) {
  const bg = variant === 'primary' ? colors.primary : variant === 'danger' ? colors.overdue : 'transparent';
  const fg = variant === 'outline' ? colors.primary : '#fff';
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[s.btn, { backgroundColor: bg }, variant === 'outline' && s.btnOutline, style]}
    >
      <Text style={[s.btnText, { color: fg }]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Field({ label, error, style, ...props }) {
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#9AA9A4"
        {...props}
        style={[s.input, error && { borderColor: colors.overdue }, props.multiline && { height: 90, textAlignVertical: 'top' }]}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

export function Chips({ label, options, value, onChange }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {!!label && <Text style={s.label}>{label}</Text>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {options.map((o) => {
          const active = o.key === value;
          return (
            <TouchableOpacity
              key={o.key}
              onPress={() => onChange(o.key)}
              style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontSize: 13 }}>
                {o.icon ? `${o.icon} ` : ''}{o.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export function ProgressBar({ pct, color }) {
  return (
    <View style={s.barBg}>
      <View style={{ width: `${Math.max(2, pct)}%`, height: '100%', backgroundColor: color, borderRadius: 4 }} />
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btn: { paddingVertical: 13, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  btnOutline: { borderWidth: 1.5, borderColor: colors.primary },
  btnText: { fontSize: 15, fontWeight: '700' },
  label: { fontSize: 13, color: colors.muted, marginBottom: 5, fontWeight: '600' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
  },
  error: { color: colors.overdue, fontSize: 12, marginTop: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    marginRight: 8,
    marginBottom: 8,
  },
  barBg: { height: 8, backgroundColor: '#E3E8E6', borderRadius: 4, overflow: 'hidden' },
});
