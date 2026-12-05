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

function WorkspaceNavigator() {
  const { isBootstrapping, isAuthenticated, logout } = useAuth();
  const { profile } = useProfile();
  const [activePage, setActivePage] = useState('profile');
  const [showLogin, setShowLogin] = useState(false);

  if (isBootstrapping) {
    return <LoadingView message="Restoring session..." />;
  }

  if (!isAuthenticated && showLogin) {
    return (
      <LoginScreen
        onBack={() => setShowLogin(false)}
        onSuccess={() => {
          setShowLogin(false);
          setActivePage('tracker');
        }}
      />
    );
  }

  function handleLogout() {
    Alert.alert('Lock Workspace', 'Sign out and return to public profile?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          logout();
          setShowLogin(false);
          setActivePage('profile');
        },
      },
    ]);
  }

  const currentPage = isAuthenticated ? activePage : 'profile';
  const headerTitle =
    currentPage === 'profile'
      ? profile?.name?.trim() || 'Personal Profile'
      : 'Personal Tracker';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {headerTitle}
        </Text>
        {isAuthenticated ? (
          <Pressable style={styles.logoutBtn} onPress={handleLogout} hitSlop={8}>
            <Ionicons name="log-out-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.logoutText}>Lock</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.trackNowBtn}
            onPress={() => setShowLogin(true)}
            hitSlop={8}
          >
            <Ionicons name="log-in-outline" size={16} color="#FFFFFF" />
            <Text style={styles.trackNowText}>Track Now</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.body}>
        {currentPage === 'tracker' ? <TrackerScreen /> : <ProfileScreen />}
      </View>

      {isAuthenticated ? (
        <View style={styles.bottomBar}>
          <Pressable
            style={styles.navItem}
            onPress={() => setActivePage('profile')}
          >
            <Ionicons
              name={currentPage === 'profile' ? 'person' : 'person-outline'}
              size={22}
              color={currentPage === 'profile' ? colors.primary : colors.textSecondary}
            />
            <Text
              style={[
                styles.navLabel,
                currentPage === 'profile' && styles.navLabelActive,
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
              name={currentPage === 'tracker' ? 'apps' : 'apps-outline'}
              size={22}
              color={currentPage === 'tracker' ? colors.primary : colors.textSecondary}
            />
            <Text
              style={[
                styles.navLabel,
                currentPage === 'tracker' && styles.navLabelActive,
              ]}
            >
              Tracker
            </Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export function AppNavigator() {
  return (
    <ProfileProvider>
      <WorkspaceNavigator />
    </ProfileProvider>
  );
}
