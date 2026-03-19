import React from 'react';
import { useAuth } from '../context/AuthContext';
import CustomerNavigator from './CustomerNavigator';
import ProviderNavigator from './ProviderNavigator';
import AdminNavigator from './AdminNavigator';

export default function MainNavigator() {
  const { user } = useAuth();
  const role = user?.role || 'customer';

  if (role === 'admin') return <AdminNavigator />;
  if (role === 'provider') return <ProviderNavigator />;
  return <CustomerNavigator />;
}
