import React, { useContext, useMemo, useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../auth/AuthContext';
import { signToken } from '../auth/jwt';
import { TEST_ACCOUNT } from '../auth/credentials';
import { isEmail, isPassword } from '../utils/validators';
import { useTheme } from '../theme/useTheme';

const LoginScreen = () => {
  const { setToken } = useContext(AuthContext);
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const dynamicStyles = useMemo(
    () => ({
      input: [
        styles.input,
        {
          color: colors.text,
          backgroundColor: colors.inputBg,
          borderColor: colors.border,
        },
      ],
      error: { color: colors.danger, marginBottom: 12 },
      button: [
        styles.button,
        {
          backgroundColor: colors.primary,
          opacity: loading ? 0.6 : 1,
        },
      ],
    }),
    [colors, loading],
  );

  const onSubmit = async () => {
    setError(null);

    if (!isEmail(email)) return setError('Invalid email');

    if (!isPassword(password))
      return setError('Password must be at least 6 characters');

    if (email !== TEST_ACCOUNT.email || password !== TEST_ACCOUNT.password) {
      return setError('Invalid email or password');
    }
  

    try {
      setLoading(true);
      const token = await signToken(email);
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userEmail', email);
      setToken(token);
    } catch (e) {
      console.log(e);
      setError(`Failed to sign in: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={[styles.title, { color: colors.text }]}>WOM Tech Test</Text>

      <TextInput
        style={dynamicStyles.input}
        placeholder="Email"
        placeholderTextColor={colors.subtext}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={dynamicStyles.input}
        placeholder="Password"
        placeholderTextColor={colors.subtext}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={dynamicStyles.error}>{error}</Text>}

      <TouchableOpacity
        style={dynamicStyles.button}
        onPress={onSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign In</Text>
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 32,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
  },
  button: { padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});

export default LoginScreen;
