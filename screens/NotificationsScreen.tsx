// screens/NotificationsScreen.tsx
import React, { useState, useEffect } from 'react';
import {} from 'react-native-safe-area-context';
import { SafeAreaView } from "react-native-safe-area-context";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  StatusBar,
  RefreshControl
} from "react-native";
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import BackHeader from '../components/BackHeader';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../App'; 

interface Notification {
  id: string;
  message: string;
  readStatus: string;
  url: string;
  timeAgo: string;
  creationDate: string;
}

type Props = StackScreenProps<RootStackParamList, 'Notifications'>;

const NotificationsScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const limit = 10;

  useEffect(() => {
    fetchNotifications();
  }, [page]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_URL}/api/customer-notifications/${user?user.customerID:null}/${page}/${limit}`
      );
      const data = await response.json();
      
      if (data.success) {
        if (page === 1) {
          setNotifications(data.data);
        } else {
          setNotifications(prev => [...prev, ...data.data]);
        }
        setTotal(data.total);
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    if (page === 1) {
      fetchNotifications();
    } else {
      setPage(1);
    }
  };

  const handleLoadMore = () => {
    if (!loading && notifications.length < total) {
      setPage(prev => prev + 1);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await fetch(`${API_URL}/api/mark-notification-read/${notificationId}`, {
        method: 'POST'
      });
      
      // Update local state
      setNotifications(notifications.map(notif => 
        notif.id === notificationId ? { ...notif, readStatus: 'read' } : notif
      ));
      setUnreadCount(prev => prev > 0 ? prev - 1 : 0);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const renderFooter = () => {
    if (!loading || notifications.length === 0) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#12A88F" />
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Feather name="bell" size={48} color="#ccc" />
        <Text style={styles.emptyText}>No notifications yet</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <BackHeader title="Notifications" onBack={() => navigation.goBack()} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{unreadCount} unread</Text>
          </View>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[
              styles.notificationItem,
              item.readStatus === 'unread' && styles.unreadNotification
            ]}
            onPress={() => {
              markAsRead(item.id);
              // Handle navigation to notification URL if needed
              // navigation.navigate(item.url);
            }}
          >
            <View style={styles.notificationContent}>
              <Feather 
                name="bell" 
                size={18} 
                color={item.readStatus === 'unread' ? '#12A88F' : '#777'} 
                style={styles.notificationIcon}
              />
              <View style={styles.notificationTextContainer}>
                <Text style={styles.notificationMessage}>{item.message}</Text>
                <Text style={styles.notificationTime}>
                  {item.timeAgo} • {new Date(item.creationDate).toLocaleDateString()}
                </Text>
              </View>
            </View>
            {item.readStatus === 'unread' && (
              <View style={styles.unreadDot} />
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#12A88F']}
            tintColor="#12A88F"
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: StatusBar.currentHeight || 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  unreadBadge: {
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  unreadBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#777',
  },
  notificationItem: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  unreadNotification: {
    backgroundColor: '#F8FDFC',
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  notificationIcon: {
    marginRight: 12,
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationMessage: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: '#777',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#12A88F',
    marginLeft: 8,
  },
  footer: {
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default NotificationsScreen;