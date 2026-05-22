import { RootStackParamList } from '@/app/(tabs)';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Product } from '../models/Product';
import { productService, UserBid } from '../services/products_service';

type NavProp = StackNavigationProp<RootStackParamList>;

type BidItem = UserBid & {
  product: Product;
};

const formatCurrency = (value: number) => {
  if (!Number.isFinite(value)) return '0,00';
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDateTime = (value: string) => {
  if (!value) return '-';

  const isoLike = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (isoLike) {
    const day = isoLike[3];
    const month = isoLike[2];
    const year = isoLike[1];
    const hour = isoLike[4];
    const minute = isoLike[5];
    if (hour && minute) {
      return `${day}/${month}/${year} ${hour}:${minute}`;
    }
    return `${day}/${month}/${year}`;
  }

  if (/^\d{2}\/\d{2}\/\d{4}(?:\s\d{2}:\d{2})?$/.test(value)) {
    return value;
  }

  return value;
};

export default function MyBidsTab() {
  const navigation = useNavigation<NavProp>();
  const [bids, setBids] = useState<BidItem[]>([]);

  const loadBids = useCallback(async () => {
    try {
      const allBids = await productService.getMyBids();
      setBids(allBids);
    } catch (error: any) {
      console.error('Erro ao carregar lances:', error);
      Alert.alert('Erro', error?.message || 'Não foi possível carregar seus lances.');
    }
  }, []);

  useEffect(() => {
    loadBids();
  }, [loadBids]);

  useFocusEffect(
    useCallback(() => {
      loadBids();
    }, [loadBids])
  );

  const handleDetails = (productId?: string) => {
    if (!productId) return;
    navigation.navigate('AuctionDetails', { productId });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title}>Meus lances</Text>
        </View>

        <FlatList
          data={bids}
          keyExtractor={(item) => item.id}
          contentContainerStyle={bids.length === 0 ? styles.emptyContainer : styles.listContent}
          refreshing={false}
          onRefresh={loadBids}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => handleDetails(item.product?.id)}
            >
              <View style={styles.cardTop}>
                <View style={styles.cardImageWrapper}>
                  {item.product?.photos?.[0] ? (
                    <Image source={{ uri: item.product.photos[0] }} style={styles.cardImage} />
                  ) : (
                    <View style={styles.cardImagePlaceholder}>
                      <Ionicons name="images-outline" size={24} color="#94a3b8" />
                    </View>
                  )}
                </View>

                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{item.product?.title ?? 'Leilão'}</Text>
                  <Text style={styles.cardMeta}>Seu lance: R$ {formatCurrency(item.amount)}</Text>
                  <Text style={styles.cardMeta}>Lance atual: R$ {formatCurrency(item.product?.minimalValue ?? 0)}</Text>
                  <Text style={styles.cardMeta}>Feito em: {formatDateTime(item.createdAt)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="hammer-outline" size={44} color="#94a3b8" />
              <Text style={styles.emptyTitle}>Nenhum lance ainda</Text>
              <Text style={styles.emptyText}>Seus lances aparecerão aqui.</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
    paddingTop: 10,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    gap: 14,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 14,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 12,
  },
  cardImageWrapper: {
    width: 88,
    height: 88,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
  },
  cardInfo: {
    flex: 1,
    gap: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardMeta: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
});
