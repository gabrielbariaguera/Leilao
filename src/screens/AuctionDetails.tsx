import { RootStackParamList } from '@/app/(tabs)';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Product } from '../models/Product';
import { authService } from '../services/authService';
import { productService } from '../services/products_service';

const formatCurrency = (value: number) => {
  if (!Number.isFinite(value)) return '0,00';
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (value: string) => {
  if (!value) return '-';
  const isoLike = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (isoLike) {
    return `${isoLike[3]}/${isoLike[2]}/${isoLike[1]}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return value;
  return value;
};

const formatDateTime = (value: string) => {
  if (!value) return '-';
  const isoLike = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (isoLike && isoLike[4] && isoLike[5]) {
    return `${isoLike[4]}:${isoLike[5]}`;
  }
  const brWithTime = value.match(/^\d{2}\/\d{2}\/\d{4}\s(\d{2}:\d{2})$/);
  if (brWithTime) return brWithTime[1];
  return '';
};

const formatBidValue = (value: string) => {
  const digits = value.replace(/\D/g, '');

  if (!digits) {
    return '';
  }

  const padded = digits.padStart(3, '0');
  const cents = padded.slice(-2);
  const integerPart = padded.slice(0, -2);
  const integerFormatted = Number(integerPart).toLocaleString('pt-BR');

  return `${integerFormatted},${cents}`;
};

const parseBidValue = (value: string) => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return Number.NaN;
  return Number(digits) / 100;
};

type NavProp = StackNavigationProp<RootStackParamList>;

type DetailsRouteProp = RouteProp<RootStackParamList, 'AuctionDetails'>;

export default function AuctionDetails() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<DetailsRouteProp>();
  const [product, setProduct] = useState<Product | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [bidValue, setBidValue] = useState('');

  const currentBid = useMemo(() => {
    if (!product) return 0;
    return product.currentPrice ?? product.minimalValue ?? 0;
  }, [product]);

  const bidNumericValue = useMemo(() => parseBidValue(bidValue), [bidValue]);
  const isBidTooLow = useMemo(() => {
    if (!bidValue) return false;
    if (!Number.isFinite(bidNumericValue)) return false;
    return bidNumericValue <= currentBid;
  }, [bidNumericValue, bidValue, currentBid]);

  const isOwner = useMemo(() => {
    return currentUserId && product?.ownerId === currentUserId;
  }, [currentUserId, product]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [user, productData] = await Promise.all([
          authService.getMe().catch(() => null),
          productService.getById(route.params.productId),
        ]);
        setCurrentUserId(user?.id ? String(user.id) : null);
        setProduct(productData);
      } catch {
        Alert.alert('Erro', 'Não foi possível carregar o leilão.');
      }
    };
    loadData();
  }, [route.params.productId]);

  const handlePlaceBid = async () => {
    const parsed = parseBidValue(bidValue);
    if (!parsed || Number.isNaN(parsed)) {
      Alert.alert('Atenção', 'Informe um valor válido para o lance.');
      return;
    }

    if (parsed <= currentBid) {
      Alert.alert('Atenção', 'O lance precisa ser maior que o valor atual.');
      return;
    }

    try {
      const updated = await productService.placeBid(route.params.productId, parsed);
      setProduct(updated);
      setBidValue('');
      Alert.alert('Sucesso', 'Lance registrado com sucesso!');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível dar o lance.');
    }
  };

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.loading}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.title}>Detalhes do leilão</Text>
          <View style={{ width: 22 }} />
        </View>

        <View style={styles.card}>
          <Text style={styles.productTitle}>{product.title}</Text>
          <Text style={styles.description}>{product.description}</Text>
          <Text style={styles.meta}>Lance atual: R$ {formatCurrency(currentBid)}</Text>
          <Text style={styles.meta}>Expira em: {formatDate(product.expireDate)} {formatDateTime(product.expireDate)}</Text>
        </View>

        {isOwner ? (
          <View style={styles.ownerBox}>
            <Text style={styles.ownerText}>Você é o dono deste leilão.</Text>
          </View>
        ) : (
          <View style={styles.bidBox}>
            <Text style={styles.bidLabel}>Dar lance</Text>
            <View style={[styles.currencyField, isBidTooLow && styles.currencyFieldError]}>
              <Text style={styles.currencyPrefix}>R$</Text>
              <TextInput
                style={styles.currencyInput}
                placeholder="0,00"
                value={bidValue}
                onChangeText={(value) => setBidValue(formatBidValue(value))}
                keyboardType="numeric"
              />
            </View>
            {isBidTooLow && (
              <Text style={styles.errorText}>
                O lance deve ser maior que R$ {formatCurrency(currentBid)}.
              </Text>
            )}
            <TouchableOpacity style={styles.bidButton} onPress={handlePlaceBid}>
              <Text style={styles.bidButtonText}>Enviar lance</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
  },
  productTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 12,
  },
  meta: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 4,
  },
  bidBox: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
  },
  bidLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10,
  },
  currencyField: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencyFieldError: {
    borderColor: '#ef4444',
  },
  currencyPrefix: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '700',
  },
  currencyInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 2,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginBottom: 10,
    fontWeight: '600',
  },
  bidButton: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  bidButtonText: {
    color: 'white',
    fontWeight: '700',
  },
  ownerBox: {
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    padding: 14,
  },
  ownerText: {
    color: '#0f172a',
    fontWeight: '600',
  },
  loading: {
    color: '#0f172a',
  },
});
