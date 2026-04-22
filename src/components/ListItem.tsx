import React, { useCallback } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/useTheme';
import type { Product } from '../api/productApi';

interface ListItemProps {
  product: Product;
  onPress?: (id: number) => void;
}

const ListItem: React.FC<ListItemProps> = ({ product, onPress }) => {
  const { colors } = useTheme();

  const handlePress = useCallback(
    () => (onPress ? onPress(product.id) : undefined),
    [onPress, product],
  );

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Image
        source={{ uri: product.thumbnail }}
        style={[styles.img, { backgroundColor: colors.border }]}
      />
      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {product.title}
        </Text>
        <Text
          numberOfLines={2}
          style={[styles.desc, { color: colors.subtext }]}
        >
          {product.description}
        </Text>
        <Text style={[styles.price, { color: colors.primary }]}>
          ${product.price}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
    marginVertical: 6,
  },
  img: {
    width: 72,
    height: 72,
    borderRadius: 8,
  },
  body: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  desc: {
    fontSize: 13,
    marginVertical: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default ListItem;
