import { useAuth } from '../context/AuthContext';
import colors from './colors';

const ROLE_THEMES = {
  customer: {
    primary: '#FF6B35',
    primaryDark: '#E55A2B',
    primaryLight: '#FF8F65',
    headerBg: '#FF6B35',
    tabActive: '#FF6B35',
    background: '#FFF9F5',
    accentBg: '#FFF1EB',
    gradient: ['#FF6B35', '#FF8F65'],
  },
  provider: {
    primary: '#0D9488',
    primaryDark: '#0B7C72',
    primaryLight: '#5EEAD4',
    headerBg: '#0D9488',
    tabActive: '#0D9488',
    background: '#F0FDFA',
    accentBg: '#CCFBF1',
    gradient: ['#0D9488', '#5EEAD4'],
  },
  admin: {
    primary: '#3B52A5',
    primaryDark: '#2E4190',
    primaryLight: '#818CF8',
    headerBg: '#3B52A5',
    tabActive: '#3B52A5',
    background: '#F5F7FF',
    accentBg: '#EEF2FF',
    gradient: ['#3B52A5', '#818CF8'],
  },
};

export default function useThemeColors() {
  const { user } = useAuth();
  const role = user?.role || 'customer';
  const roleTheme = ROLE_THEMES[role] || ROLE_THEMES.customer;

  return {
    ...colors,
    ...roleTheme,
    role,
  };
}

export { ROLE_THEMES };
