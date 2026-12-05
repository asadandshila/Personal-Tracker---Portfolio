import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FormField } from '../../../shared/components/FormField';
import { colors } from '../../../shell/theme';
import { useAuth } from '../hooks/useAuth';
import { styles } from './LoginScreen.styles';

export function LoginScreen() {
  const { login, apiBaseUrl } = useAuth();
  const [password, setPassword] = useState('');
  const [serverUrl, setServerUrl] = useState(apiBaseUrl);
  const [showPassword, setShowPassword] = useState(false);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login(password, serverUrl);
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.hero}>
            <View style={styles.badge}>
              <Ionicons name="shield-checkmark" size={28} color={colors.primary} />
            </View>
            <Text style={styles.title}>Personal Tracker</Text>
            <Text style={styles.subtitle}>
              Sign in using your private ENV password to access your profile and trackers.
            </Text>
          </View>

          <View style={styles.card}>
            <FormField
              label="Access Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter APP_PASSWORD"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              rightElement={
                <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              }
            />

            <Pressable
              style={styles.configToggle}
              onPress={() => setShowServerConfig((prev) => !prev)}
            >
              <Ionicons name="server-outline" size={16} color={colors.primary} />
              <Text style={styles.configToggleText}>
                {showServerConfig ? 'Hide API Server URL' : 'Configure API Server URL'}
              </Text>
            </Pressable>

            {showServerConfig ? (
              <View style={styles.serverBox}>
                <FormField
                  label="Express API Base URL"
                  value={serverUrl}
                  onChangeText={setServerUrl}
                  placeholder="http://10.0.2.2:4000"
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Text style={styles.helperText}>
                  Android Emulator uses http://10.0.2.2:4000. Physical Android phones should use
                  your computer LAN IP (e.g. http://192.168.1.10:4000).
                </Text>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              style={[styles.loginButton, submitting && styles.disabled]}
              onPress={handleLogin}
              disabled={submitting}
            >
              <Text style={styles.loginButtonText}>
                {submitting ? 'Verifying...' : 'Unlock Workspace'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
