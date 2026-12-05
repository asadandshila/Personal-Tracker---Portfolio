import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LoginScreen } from '../features/auth/components/LoginScreen';
import { useAuth } from '../features/auth/hooks/useAuth';
import { ProfileScreen } from '../features/profile/components/ProfileScreen';
import { ProfileProvider, useProfile } from '../features/profile/hooks/useProfile';
import { TrackerScreen } from '../features/tracker/components/TrackerScreen';
import { LoadingView } from '../shared/components/LoadingView';
import { styles } from './AppNavigator.styles';
import { colors } from './theme';

function AuthenticatedNavigator({ logout }) {
  const { profile } = useProfile();
  const [activePage, setActivePage] = useState('tracker');

  function handleLogout() {
    Alert.alert('Lock Workspace', 'Sign out and return to password screen?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  }

  const headerTitle =
    activePage === 'profile'
      ? profile?.name?.trim() || 'Personal Profile'
      : 'Personal Tracker';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {headerTitle}
        </Text>
        <Pressable style={styles.logoutBtn} onPress={handleLogout} hitSlop={8}>
          <Ionicons name="log-out-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.logoutText}>Lock</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        {activePage === 'profile' ? <ProfileScreen /> : <TrackerScreen />}
      </View>

      <View style={styles.bottomBar}>
        <Pressable
          style={styles.navItem}
          onPress={() => setActivePage('profile')}
        >
          <Ionicons
            name={activePage === 'profile' ? 'person' : 'person-outline'}
            size={22}
            color={activePage === 'profile' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.navLabel,
              activePage === 'profile' && styles.navLabelActive,
            ]}
          >
            Profile
          </Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => setActivePage('tracker')}
        >
          <Ionicons
            name={activePage === 'tracker' ? 'apps' : 'apps-outline'}
            size={22}
            color={activePage === 'tracker' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.navLabel,
              activePage === 'tracker' && styles.navLabelActive,
            ]}
          >
            Tracker
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export function AppNavigator() {
  const { isBootstrapping, isAuthenticated, logout } = useAuth();

  if (isBootstrapping) {
    return <LoadingView message="Restoring session..." />;
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <ProfileProvider>
      <AuthenticatedNavigator logout={logout} />
    </ProfileProvider>
  );
}
