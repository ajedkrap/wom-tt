import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import type { RouteProp } from '@react-navigation/native';

import { RootStackParamList } from '../navigation/RootNavigator';
import { AuthContext } from '../auth/AuthContext';
import { getProduct, Product } from '../api/productApi';
import { SessionExpiredError } from '../api/error';
import ListItem from '../components/ListItem';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';
import { useTheme } from '../theme/useTheme';

interface DetailScreenProps {
  route: RouteProp<RootStackParamList, 'Detail'>;
}

const DetailScreen: React.FC<DetailScreenProps> = ({ route }) => {
  const { id } = route.params;
  const { colors } = useTheme();
  const { logout } = useContext(AuthContext);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);
        const p = await getProduct(id);
        setProduct(p);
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
    [id, logout],
  );

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={() => load()} />;
  if (!product) return <EmptyState message="Product not found" />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingVertical: 8 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          tintColor={colors.primary}
        />
      }
    >
      {/* Reusable list item at the top — same component used on Home */}
      <ListItem product={product} />

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.subtext }]}>Category</Text>
        <Text style={[styles.category, { color: colors.text }]}>
          {product.category}
        </Text>
      </View>

      {product.brand && (
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.subtext }]}>Brand</Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {product.brand}
          </Text>
        </View>
      )}

      <View style={styles.row}>
        <View style={[styles.section, { flex: 1 }]}>
          <Text style={[styles.label, { color: colors.subtext }]}>Rating</Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {product.rating.toFixed(1)}
          </Text>
        </View>
        <View style={[styles.section, { flex: 1 }]}>
          <Text style={[styles.label, { color: colors.subtext }]}>Stock</Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {product.stock}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.subtext }]}>
          Description
        </Text>
        <Text style={[styles.value, { color: colors.text }]}>
          {product.description}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: 0,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  category: {
    textTransform: 'capitalize',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default DetailScreen;
