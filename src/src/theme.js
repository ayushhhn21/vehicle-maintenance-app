export const colors = {
  primary: '#0F3D3E',
  accent: '#E09F1F',
  bg: '#F2F4F3',
  card: '#FFFFFF',
  text: '#16231F',
  muted: '#667873',
  border: '#D8DFDC',
  good: '#2E8B57',
  soon: '#D98A00',
  overdue: '#C8372D',
};

export const statusColor = (s) =>
  s === 'good' ? colors.good : s === 'soon' ? colors.soon : colors.overdue;

export const statusLabel = (s) =>
  s === 'good' ? 'Healthy' : s === 'soon' ? 'Due soon' : 'Overdue';
