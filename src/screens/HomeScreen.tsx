import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/RootNavigator';
import { AuthContext } from '../auth/AuthContext';
import { getProducts, Product } from '../api/productApi';
import ListItem from '../components/ListItem';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';
import { useTheme } from '../theme/useTheme';
import { SessionExpiredError } from '../api/error';

interface HomeScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const { logout } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('userEmail').then(e => setEmail(e ?? ''));
  }, []);

  const load = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);
        const products = await getProducts();
        setData(products);
      } catch (e: any) {
        if (e instanceof SessionExpiredError) {
          await logout();
          return;
        }
        setError(e?.message ?? 'Failed to load');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [logout],
  );

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = useCallback(
    (id: number) => {
      navigation.navigate('Detail', { id });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ListItem product={item} onPress={openDetail} />
    ),
    [openDetail],
  );

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={() => load()} />;

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={[styles.flex]}>
          <Text style={[styles.hello, { color: colors.subtext }]}>
            Signed in as
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.email, { color: colors.text }]}
          >
            {email}
          </Text>
        </View>
        <TouchableOpacity
          onPress={logout}
          style={[styles.logout, { borderColor: colors.border }]}
        >
          <Text style={[styles.logoutText, { color: colors.danger }]}>
            Logout
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={<EmptyState message="No products" />}
        contentContainerStyle={styles.verticalPadding}
        initialNumToRender={8}
        windowSize={10}
        removeClippedSubviews
      />
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  verticalPadding: { paddingVertical: 8 },
  hello: { fontSize: 12 },
  email: { fontSize: 16, fontWeight: '600' },
  logout: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  logoutText: { fontWeight: '600' },
});

export default HomeScreen;
