import { RootStackParamList } from '@/app/(tabs)';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NotificationItem, notificationsService } from '../services/notifications_service';

type NavProp = StackNavigationProp<RootStackParamList>;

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
  return value;
};

export default function Notifications() {
  const navigation = useNavigation<NavProp>();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isClearing, setIsClearing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await notificationsService.getAll();
      setNotifications(data);
    } catch {
      setNotifications([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  const handleNotificationPress = async (item: NotificationItem) => {
    try {
      if (!item.is_read) {
        await notificationsService.markAsRead(item.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
        );
      }
    } catch {
      // no-op to preserve UX even if mark-as-read fails
    }

    if (item.product_id) {
      navigation.navigate('AuctionDetails', { productId: String(item.product_id) });
    }
  };

  const handleClearNotifications = () => {
    Alert.alert(
      'Limpar notificações',
      'Deseja apagar todas as notificações recebidas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsClearing(true);
              await notificationsService.clearAll();
              setNotifications([]);
            } catch {
              // mantém a lista atual se a limpeza falhar
            } finally {
              setIsClearing(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.title}>Notificações</Text>
          <View style={styles.badgeWrapper}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearNotifications}
              disabled={isClearing || notifications.length === 0}
            >
              <Ionicons
                name="trash-outline"
                size={16}
                color={notifications.length === 0 ? '#94a3b8' : '#dc2626'}
              />
              <Text
                style={[
                  styles.clearButtonText,
                  notifications.length === 0 && styles.clearButtonTextDisabled,
                ]}
              >
                {isClearing ? 'Limpando...' : 'Limpar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={notifications}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={notifications.length === 0 ? styles.emptyContainer : styles.listContent}
          onRefresh={loadNotifications}
          refreshing={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, !item.is_read && styles.cardUnread]}
              onPress={() => handleNotificationPress(item)}
            >
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                {!item.is_read ? <View style={styles.unreadDot} /> : null}
              </View>
              <Text style={styles.cardMessage}>{item.message}</Text>
              <Text style={styles.cardDate}>{formatDateTime(item.created_at)}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="notifications-off-outline" size={44} color="#94a3b8" />
              <Text style={styles.emptyTitle}>Sem notificações</Text>
              <Text style={styles.emptyText}>Quando chegar algo, aparece aqui.</Text>
            </View>
          }
        />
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
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  badgeWrapper: {
    minWidth: 22,
    alignItems: 'flex-end',
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '800',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#fee2e2',
  },
  clearButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#dc2626',
  },
  clearButtonTextDisabled: {
    color: '#94a3b8',
  },
  listContent: {
    paddingBottom: 30,
    gap: 10,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 30,
  },
  emptyState: {
    alignItems: 'center',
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
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardUnread: {
    borderColor: '#7c3aed',
    backgroundColor: '#f5f3ff',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#7c3aed',
  },
  cardMessage: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 8,
  },
  cardDate: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
});
