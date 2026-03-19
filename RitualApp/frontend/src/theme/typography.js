import { Platform } from 'react-native';

const fontFamily = Platform.OS === 'ios' ? 'System' : 'Roboto';

export default {
  h1: { fontSize: 28, fontWeight: '700', fontFamily, lineHeight: 36 },
  h2: { fontSize: 24, fontWeight: '700', fontFamily, lineHeight: 32 },
  h3: { fontSize: 20, fontWeight: '600', fontFamily, lineHeight: 28 },
  h4: { fontSize: 18, fontWeight: '600', fontFamily, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400', fontFamily, lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400', fontFamily, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', fontFamily, lineHeight: 16 },
  button: { fontSize: 16, fontWeight: '600', fontFamily, lineHeight: 24 },
  label: { fontSize: 14, fontWeight: '500', fontFamily, lineHeight: 20 },
};
