// components/NotificationDropdown.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

interface Notification {
  id: string;
  message: string;
  readStatus: string;
  url: string;
  timeAgo: string;
}

const NotificationDropdown: React.FC<{
  visible: boolean;
  onClose: () => void;
  onSeeAll: () => void;
}> = ({ visible, onClose, onSeeAll }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (visible && user) {
      fetchNotifications();
    }
  }, [visible, user]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/customer-notifications/${user?user.customerID:null}/1/5`);
      const data = await response.json();
      
      if (data.success) {
        setNotifications(data.data);
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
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

  if (!visible) return null;

  return (
    <View style={styles.dropdownContainer}>
      <View style={styles.dropdownHeader}>
        <Text style={styles.dropdownTitle}>Notifications</Text>
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#12A88F" />
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No notifications</Text>
        </View>
      ) : (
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
                onClose();
              }}
            >
              <View style={styles.notificationContent}>
                <Feather 
                  name="bell" 
                  size={16} 
                  color={item.readStatus === 'unread' ? '#12A88F' : '#777'} 
                  style={styles.notificationIcon}
                />
                <Text style={styles.notificationMessage}>{item.message}</Text>
              </View>
              <Text style={styles.notificationTime}>{item.timeAgo}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity style={styles.seeAllButton} onPress={onSeeAll}>
        <Text style={styles.seeAllText}>See All Notifications</Text>
        <Feather name="chevron-right" size={16} color="#12A88F" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdownContainer: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 320,
    maxHeight: 400,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 100,
    paddingVertical: 12,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dropdownTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  unreadBadge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#777',
    fontSize: 14,
  },
  notificationItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  unreadNotification: {
    backgroundColor: '#F8FDFC',
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  notificationIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  notificationMessage: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  notificationTime: {
    fontSize: 12,
    color: '#777',
    marginLeft: 24,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  seeAllText: {
    color: '#12A88F',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
});

export default NotificationDropdown;