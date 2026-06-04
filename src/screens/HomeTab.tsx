import { RootStackParamList } from '@/app/(tabs)';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Product } from '../models/Product';
import { authService } from '../services/authService';
import { notificationsService } from '../services/notifications_service';
import { productService } from '../services/products_service';

type NavProp = StackNavigationProp<RootStackParamList>;

export default function HomeTab() {
  const navigation = useNavigation<NavProp>();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const formatValueWithThousands = (value: number) => {
    const integerValue = Math.trunc(value);
    return integerValue.toLocaleString('pt-BR');
  };

  const formatExpirationDateDisplay = (value: string) => {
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

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  const loadProducts = useCallback(async () => {
    try {
      const allProducts = await productService.getAll();
      setProducts(allProducts);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os leilões.');
    }
  }, []);

  const loadUnreadNotifications = useCallback(async () => {
    try {
      const notifications = await notificationsService.getAll();
      setUnreadCount(notifications.filter((item) => !item.is_read).length);
    } catch {
      setUnreadCount(0);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await authService.getMe();
        setCurrentUserId(user?.id ? String(user.id) : null);
      } catch {
        setCurrentUserId(null);
      }
    };
    loadUser();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
      loadUnreadNotifications();
    }, [loadProducts, loadUnreadNotifications])
  );

  const handleDelete = (product: Product) => {
    Alert.alert('Excluir leilão', `Deseja excluir "${product.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          if (!product.id) return;

          try {
            await productService.delete(product.id);
            await loadProducts();
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível excluir o leilão.');
          }
        },
      },
    ]);
  };

  const handleEdit = (product: Product) => {
    navigation.navigate('CreateAuction', {
      product: {
        id: product.id,
        ownerId: product.ownerId,
        title: product.title,
        description: product.description,
        minimalValue: product.minimalValue,
        expireDate: product.expireDate,
        photos: product.photos,
      },
    });
  };

  const handleDetails = (product: Product) => {
    navigation.navigate('AuctionDetails', { productId: product.id ?? '' });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Leilões</Text>
            <Text style={styles.subtitle}>Encontre um leilão pelo nome</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications-outline" size={24} color="#0f172a" />
            {unreadCount > 0 ? (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#64748b" />
          <TextInput
            value={searchTerm}
            onChangeText={setSearchTerm}
            placeholder="Buscar por nome do leilão"
            placeholderTextColor="#94a3b8"
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchTerm.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchTerm('')}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          ) : null}
        </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id ?? item.title}
        contentContainerStyle={filteredProducts.length === 0 ? styles.emptyContainer : styles.listContent}
        refreshing={false}
        onRefresh={loadProducts}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.cardImageWrapper}>
                {item.photos?.[0] ? (
                  <Image source={{ uri: item.photos[0] }} style={styles.cardImage} />
                ) : (
                  <View style={styles.cardImagePlaceholder}>
                    <Ionicons name="images-outline" size={24} color="#94a3b8" />
                  </View>
                )}
              </View>

              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDescription} numberOfLines={2}>
                  {item.description}
                </Text>
                <Text style={styles.cardMeta}>
                  Lance mínimo: R$ {formatValueWithThousands(item.minimalValue)}
                </Text>
                <Text style={styles.cardMeta}>Expira em: {formatExpirationDateDisplay(item.expireDate)}</Text>
              </View>
            </View>

            <View style={styles.actionsRow}>
              {currentUserId && item.ownerId === currentUserId ? (
                <>
                  <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
                    <Ionicons name="create-outline" color="#0f172a" size={18} />
                    <Text style={styles.editButtonText}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item)}>
                    <Ionicons name="trash-outline" color="white" size={18} />
                    <Text style={styles.deleteButtonText}>Excluir</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity style={styles.detailsButton} onPress={() => handleDetails(item)}>
                  <Ionicons name="eye-outline" color="#0f172a" size={18} />
                  <Text style={styles.editButtonText}>Detalhes</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="archive-outline" size={44} color="#94a3b8" />
            <Text style={styles.emptyTitle}>Nenhum leilão ainda</Text>
            <Text style={styles.emptyText}>Toque no botão + para criar o primeiro.</Text>
          </View>
        }
      />

        <TouchableOpacity 
          style={styles.floatingButton}
          onPress={() => {
            navigation.navigate('CreateAuction', undefined);
          }}
        >
          <Ionicons name="add" color="white" size={32} />
        </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
    paddingTop: 10
  },
  subtitle: {
    fontSize: 16,
    color: '#475569',
  },
  searchBox: {
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 14,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
    paddingVertical: 0,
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
    backgroundColor: '#e2e8f0',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
  },
  cardDescription: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  cardMeta: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  editButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  detailsButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  editButtonText: {
    color: '#0f172a',
    fontWeight: '700',
  },
  deleteButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: '700',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  notificationButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '800',
  },
});
