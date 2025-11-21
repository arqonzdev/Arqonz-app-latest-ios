import React, { useState, useEffect, useRef } from 'react';
import {} from 'react-native-safe-area-context';
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
  StatusBar
} from "react-native";
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_URL } from "../config";
import BottomNavigation from '../components/BottomNavigation';
import RenderHtml from 'react-native-render-html';
import { LogBox } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';

import { useFonts } from 'expo-font';

LogBox.ignoreLogs([
  'Support for defaultProps will be removed from function components in a future major release',
]);

type AQIQScreenProps = StackScreenProps<RootStackParamList, 'AQIQ'>;

interface Message {
  user: string;
  bot: string;
}

interface Thread {
  ThreadId: string;
  ThreadTitle: string;
  conversationHistory: Message[];
}

const AQIQScreen: React.FC<AQIQScreenProps> = ({ navigation, route }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [conversation, setConversation] = useState<Message[]>([]);
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const { width } = useWindowDimensions();
  
  let [fontsLoaded] = useFonts({
    'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
    'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
  });

  // Animation for sidebar
  const sidebarWidth = Dimensions.get('window').width * 0.75;
  const sidebarPosition = useRef(new Animated.Value(-sidebarWidth)).current;

  // Fetch threads when component mounts or user changes
  useEffect(() => {
    if (!user) {
      navigation.replace('Login');
      return;
    }
    fetchThreads();
  }, [user, navigation]);

  // Handle thread ID from route params
  useEffect(() => {
    if (route.params?.threadId) {
      loadThread(route.params.threadId);
    }
  }, [route.params]);

  // Animate sidebar
  useEffect(() => {
    Animated.timing(sidebarPosition, {
      toValue: sidebarOpen ? 0 : -sidebarWidth,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [sidebarOpen]);

  // Fetch all threads for the user
  const fetchThreads = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_URL}/api/arqonz-chat/${user?.customerID}`);
      
      if (response.data.success && response.data.threads) {
        setThreads(response.data.threads);
        
        // If there's no selected thread, select the first one
        if (response.data.threads.length > 0 && !selectedThread) {
          const firstThread = response.data.threads[0];
          setSelectedThread(firstThread.ThreadId);
          setConversation(firstThread.conversationHistory || []);
        }
      }
    } catch (error) {
      console.error('Error fetching threads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load a specific thread's conversation
  const loadThread = async (threadId: string) => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_URL}/api/arqonz-thread-chat/${threadId}`);
      
      if (response.data.success) {
        setSelectedThread(threadId);
        setConversation(response.data.conversationHistory || []);
        setSidebarOpen(false);
      }
    } catch (error) {
      console.error('Error loading thread:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Create a new thread
  const createNewThread = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post(`${API_URL}/api/create-thread/${user?.customerID}`);
      
      if (response.data.success && response.data.threadId) {
        const newThreadId = response.data.threadId;
        
        // Add the new thread to our local state
        const newThread: Thread = {
          ThreadId: newThreadId,
          ThreadTitle: 'New Chat',
          conversationHistory: []
        };
        
        setThreads(prev => [newThread, ...prev]);
        setSelectedThread(newThreadId);
        setConversation([]);
        setSidebarOpen(false);
      }
    } catch (error) {
      console.error('Error creating thread:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Send a message to the current thread
  const sendMessage = async () => {
    if (!message.trim() || !selectedThread || !user) return;
    
    try {
      setIsSending(true);
      const userMessage = message;
      
      // Add user message immediately to the UI
      setConversation(prev => [...prev, { user: userMessage, bot: '' }]);
      setMessage('');
      
      // Scroll to bottom after adding user message
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
      
      // Send the message to the API
      const response = await axios.post(`${API_URL}/api/arqonz-ai-send/${user.customerID}`, {
        message: userMessage,
        threadId: selectedThread
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      if (response.data.success) {
        // Update the conversation with the bot's response
        setConversation(prev => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1].bot = response.data.botResponse;
          }
          return updated;
        });
        
        // Refresh threads to update titles if needed
        await fetchThreads();
        
        // Scroll to bottom after bot response
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Show error in the UI
      setConversation(prev => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1].bot = "Sorry, there was an error processing your request.";
        }
        return updated;
      });
    } finally {
      setIsSending(false);
    }
  };

  // Render a single message
  const renderMessage = (msg: Message, index: number) => {
    return (
      <View key={index}>
        {msg.user && (
          <View style={styles.userMessage}>
            <Text style={styles.messageText}>{msg.user}</Text>
          </View>
        )}
        {msg.bot && (
          <View style={styles.botMessage}>
            {/* Use RenderHtml for HTML content */}
            <RenderHtml
              contentWidth={width * 0.7} // Set appropriate width (70% of screen width)
              source={{ html: msg.bot }}
              baseStyle={styles.htmlBaseStyle}
              tagsStyles={{
                p: { marginBottom: 10, fontFamily: 'UrbanistReg' },
                b: { fontWeight: 'bold', fontFamily: 'UrbanistBold' },
                strong: { fontWeight: 'bold', fontFamily: 'UrbanistBold' },
                i: { fontStyle: 'italic', fontFamily: 'UrbanistReg' },
                em: { fontStyle: 'italic', fontFamily: 'UrbanistReg' },
                a: { color: '#0088cc', textDecorationLine: 'underline', fontFamily: 'UrbanistReg' },
                ul: { marginLeft: 20, marginBottom: 10, fontFamily: 'UrbanistReg' },
                ol: { marginLeft: 20, marginBottom: 10, fontFamily: 'UrbanistReg' },
                li: { marginBottom: 5, fontFamily: 'UrbanistReg' }
              }}
            />
          </View>
        )}
      </View>
    );
  };

  if (!fontsLoaded) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setSidebarOpen(true)}>
          <Image 
            source={require('../assets/icons/sidebar-icon.png')} 
            style={styles.sidebarIcon}
          />
        </TouchableOpacity>
        <Image 
          source={require('../assets/icons/AQ-IQ.png')} 
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.headerRight} />
      </View>

      {/* Sidebar */}
      <Animated.View 
        style={[
          styles.sidebar,
          { 
            transform: [{ translateX: sidebarPosition }],
            width: sidebarWidth,
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.newChatButton}
          onPress={createNewThread}
        >
          <LinearGradient
            colors={['#FFECE3', '#E4C7B8']}
            style={styles.newChatGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
          >
            <Image 
              source={require('../assets/icons/AQ-newchat.png')}
              style={styles.newChatIcon}
            />
            <Text style={styles.newChatText}>New Chat</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <View style={styles.historyHeader}>
          <Image 
            source={require('../assets/icons/chat-histroy.png')}
            style={styles.historyIcon}
          />
          <Text style={styles.historyTitle}>History</Text>
        </View>
        
        {isLoading && threads.length === 0 ? (
          <View style={styles.loadingSidebar}>
            <ActivityIndicator size="small" color="#10B981" />
          </View>
        ) : (
          <ScrollView style={styles.threadList}>
            {threads.map((thread) => (
              <TouchableOpacity
                key={thread.ThreadId}
                style={[
                  styles.threadItem,
                  selectedThread === thread.ThreadId && styles.selectedThreadItem
                ]}
                onPress={() => loadThread(thread.ThreadId)}
              >
                <Text 
                  style={styles.threadTitle} 
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {thread.ThreadTitle || 'New Chat'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </Animated.View>

      {/* Overlay when sidebar is open */}
      {sidebarOpen && (
        <TouchableOpacity 
          style={styles.overlay}
          onPress={() => setSidebarOpen(false)}
          activeOpacity={1}
        />
      )}

      {/* Main Chat Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
        keyboardVerticalOffset={90}
      >
        {isLoading && conversation.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#10B981" />
          </View>
        ) : selectedThread ? (
          <>
            <ScrollView
              ref={scrollViewRef}
              contentContainerStyle={styles.chatContent}
              onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
              {conversation.length === 0 ? (
                <View style={styles.emptyChatMessage}>
                  <Text style={styles.emptyChatText}>Start a new conversation with AQ-IQ...</Text>
                </View>
              ) : (
                conversation.map(renderMessage)
              )}
              {isSending && (
                <View style={styles.botMessage}>
                  <ActivityIndicator size="small" color="#10B981" />
                </View>
              )}
            </ScrollView>
            
            {/* Input Area */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Message AQ-IQ..."
                placeholderTextColor="#999"
                value={message}
                onChangeText={setMessage}
                multiline
                editable={!isSending}
                onSubmitEditing={sendMessage}
              />
              <TouchableOpacity 
                style={[
                  styles.sendButton,
                  (!message.trim() || isSending) && styles.sendButtonDisabled
                ]}
                onPress={sendMessage}
                disabled={isSending || !message.trim()}
              >
                <LinearGradient
                  colors={['#FFECE3', '#E4C7B8']}
                  style={styles.sendButtonGradient}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                >
                  <Image 
                    source={require('../assets/icons/send-icon.png')}
                    style={styles.sendIcon}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.emptyChat}>
            <Text style={styles.emptyChatText}>Start a new conversation with AQ-IQ</Text>
            <TouchableOpacity 
              style={styles.startChatButton}
              onPress={createNewThread}
            >
              <LinearGradient
                colors={['#FFECE3', '#E4C7B8']}
                style={styles.startChatButtonGradient}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
              >
                <Text style={styles.startChatButtonText}>Start New Chat</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
      
      <BottomNavigation />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingSidebar: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: '#FFFFFF',
    shadowColor: '#E4C7B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.7,
    shadowRadius: 5.5,
    elevation: 2,
  },
  sidebarIcon: {
    width: 24,
    height: 24,
    tintColor: '#333',
  },
  logo: {
    height: 30,
    width: 100,
  },
  headerRight: {
    width: 24,
    height: 24,
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 100,
    shadowColor: '#E4C7B8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 5.5,
    elevation: 2,
    paddingTop: 60,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 99,
  },
  newChatButton: {
    borderRadius: 10,
    overflow: 'hidden',
    margin: 15,
  },
  newChatGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  newChatIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
    tintColor: '#333',
  },
  newChatText: {
    fontSize: 16,
    fontFamily: 'UrbanistBold',
    color: '#333',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F3F3',
  },
  historyIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
    tintColor: '#333',
  },
  historyTitle: {
    fontSize: 16,
    fontFamily: 'UrbanistBold',
    color: '#333',
  },
  threadList: {
    flex: 1,
  },
  threadItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F3F3',
  },
  selectedThreadItem: {
    backgroundColor: '#E6F2F1',
  },
  threadTitle: {
    fontSize: 14,
    fontFamily: 'UrbanistReg',
    color: '#333',
  },
  chatContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  chatContent: {
    padding: 20,
    paddingBottom: 80,
  },
  emptyChat: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyChatMessage: {
    alignItems: 'center',
    padding: 20,
  },
  emptyChatText: {
    fontSize: 16,
    fontFamily: 'UrbanistReg',
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  startChatButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  startChatButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  startChatButtonText: {
    color: '#333',
    fontFamily: 'UrbanistBold',
    fontSize: 16,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#F3F3F3',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    maxWidth: '80%',
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#E6F2F1',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    maxWidth: '80%',
  },
  messageText: {
    fontSize: 16,
    fontFamily: 'UrbanistReg',
    color: '#333',
  },
  htmlBaseStyle: {
    color: '#333',
    fontSize: 16,
    fontFamily: 'UrbanistReg',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#FFFFFF',
    marginBottom: 100,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: '#E4C7B8',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    backgroundColor: '#FFFFFF',
    fontFamily: 'UrbanistReg',
    color: '#333',
  },
  sendButton: {
    borderRadius: 20,
    overflow: 'hidden',
    width: 40,
    height: 40,
  },
  sendButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendIcon: {
    width: 20,
    height: 20,
    tintColor: '#333',
  },
});

export default AQIQScreen;