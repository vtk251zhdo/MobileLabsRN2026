import { Redirect } from 'expo-router';
import { useAdmin } from '../context/AdminContext';

export default function Index() {
  const { isAuthenticated } = useAdmin();
  return <Redirect href={isAuthenticated ? '/(admin)/dashboard' : '/(auth)/login'} />;
}