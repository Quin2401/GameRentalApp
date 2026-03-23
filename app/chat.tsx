import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const API_BASE = "http://localhost:3000";

// 🚀 ĐỔI TÊN THÀNH COMPONENT (Thay vì Screen)
export default function AdminChatWidget({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const dotPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulse, { toValue: 0.3, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(dotPulse, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
      ])
    ).start();
  }, []);

  useEffect(() => {
    const initChat = async () => {
      const id = await AsyncStorage.getItem('userId');
      setUserId(id);
      fetchMessages(id);
    };
    initChat();

    const radarInterval = setInterval(async () => {
      const id = await AsyncStorage.getItem('userId');
      fetchMessages(id);
    }, 2000);

    return () => clearInterval(radarInterval);
  }, []);

  const fetchMessages = async (currentUserId: string | null) => {
    if (!currentUserId) return;
    try {
      const response = await fetch(`${API_BASE}/messages`);
      const allMessages = await response.json();
      
      const userChatHistory = allMessages.filter(
        (msg: any) => msg.senderId === currentUserId || msg.receiverId === currentUserId
      );
      
      setMessages(userChatHistory);
    } catch (error) {
      console.log("Lỗi tín hiệu Radar:", error);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || !userId) return;

    const newMessage = {
      id: `msg_${Date.now()}`,
      senderId: userId,
      receiverId: 'admin', 
      text: inputText.trim(),
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText('');

    try {
      await fetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMessage)
      });
    } catch (error) {
      console.log("Lỗi đường truyền:", error);
    }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMe = item.senderId === userId;

    return (
      <View style={[styles.messageWrapper, isMe ? styles.messageMe : styles.messageAdmin]}>
        {!isMe && (
          <View style={styles.adminAvatar}>
            <MaterialCommunityIcons name="shield-crown-outline" size={14} color="#FF007A" />
          </View>
        )}
        <View style={[styles.messageBubble, isMe ? styles.bubbleMe : styles.bubbleAdmin]}>
          <Text style={styles.messageText}>{item.text}</Text>
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.floatingWidget} 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.hologramWindow}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerCenter}>
            <MaterialCommunityIcons name="radio-tower" size={18} color="#FF007A" style={{marginRight: 8}} />
            <View>
              <Text style={styles.headerTitle}>SECURE_COMM_LINK</Text>
              <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 2}}>
                <Animated.View style={[styles.onlineDot, { opacity: dotPulse }]} />
                <Text style={styles.subTitle}>ADMIN_ONLINE</Text>
              </View>
            </View>
          </View>
          
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <MaterialCommunityIcons name="close" size={20} color="#8A9EAB" />
          </TouchableOpacity>
        </View>

        {/* KHUNG CHAT */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.chatContainer}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="radar" size={40} color="rgba(0, 240, 255, 0.3)" />
              <Text style={styles.emptyStateText}>NO_DATA_LOGS</Text>
            </View>
          }
        />

        {/* THANH NHẬP LỆNH */}
        <View style={styles.inputSection}>
          <View style={[styles.inputWrapper, isInputFocused && styles.inputWrapperFocused]}>
            <Text style={[styles.terminalPrompt, isInputFocused && { color: '#FFF' }]}>{'>_'}</Text>
            <TextInput
              style={[styles.input, Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}]}
              placeholder="Nhập tín hiệu..."
              placeholderTextColor="#47627D"
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={sendMessage}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
            />
          </View>
          <TouchableOpacity 
            style={[styles.sendBtn, !inputText.trim() && { opacity: 0.5, shadowOpacity: 0 }]} 
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            <MaterialCommunityIcons name="send-outline" size={16} color="#050914" style={{marginLeft: 3}} />
          </TouchableOpacity>
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // 🚀 ĐẶT VỊ TRÍ CHO WIDGET Ở GÓC DƯỚI BÊN PHẢI
  floatingWidget: { 
    position: 'absolute', 
    bottom: 80, 
    right: 20,  
    width: 320, 
    height: 450, 
    zIndex: 999, 
    elevation: 999 
  },
  
  hologramWindow: {
    flex: 1,
    backgroundColor: 'rgba(5, 9, 20, 0.95)', 
    borderRadius: 20, 
    borderWidth: 1,
    borderColor: 'rgba(255, 0, 122, 0.4)', 
    overflow: 'hidden',
    shadowColor: '#FF007A',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: 'rgba(255, 0, 122, 0.05)', borderBottomWidth: 1, borderBottomColor: 'rgba(255, 0, 122, 0.2)' },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { color: '#FF007A', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00C853', marginRight: 4, shadowColor: '#00C853', shadowOpacity: 1, shadowRadius: 5 },
  subTitle: { color: '#00C853', fontSize: 9, fontWeight: 'bold', letterSpacing: 1 },

  chatContainer: { paddingHorizontal: 15, paddingVertical: 15, gap: 12, flexGrow: 1 },
  
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 80 },
  emptyStateText: { color: 'rgba(0, 240, 255, 0.4)', fontSize: 12, fontWeight: '900', letterSpacing: 3, marginTop: 10 },

  messageWrapper: { flexDirection: 'row', width: '100%', alignItems: 'flex-end' },
  messageMe: { justifyContent: 'flex-end' },
  messageAdmin: { justifyContent: 'flex-start' },
  
  adminAvatar: { width: 28, height: 28, borderRadius: 8, backgroundColor: 'rgba(255, 0, 122, 0.15)', borderWidth: 1, borderColor: '#FF007A', justifyContent: 'center', alignItems: 'center', marginRight: 8, marginBottom: 5 },
  
  messageBubble: { maxWidth: '80%', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14 },
  bubbleMe: { backgroundColor: 'rgba(0, 240, 255, 0.15)', borderBottomRightRadius: 4, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.4)' },
  bubbleAdmin: { backgroundColor: 'rgba(255, 0, 122, 0.15)', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: 'rgba(255, 0, 122, 0.4)' },
  
  messageText: { color: '#FFF', fontSize: 12, lineHeight: 18 },
  timestamp: { color: '#47627D', fontSize: 9, marginTop: 4, alignSelf: 'flex-end', fontWeight: 'bold' },

  inputSection: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: 'rgba(0, 0, 0, 0.4)', borderTopWidth: 1, borderTopColor: 'rgba(255, 0, 122, 0.2)' },
  
  inputWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)', borderWidth: 1, borderColor: 'rgba(255, 0, 122, 0.2)', height: 40, borderRadius: 12, paddingHorizontal: 12, marginRight: 10 },
  inputWrapperFocused: { borderColor: '#FF007A', backgroundColor: 'rgba(255, 0, 122, 0.05)', shadowColor: '#FF007A', shadowOpacity: 0.3, shadowRadius: 10 },
  
  terminalPrompt: { color: '#FF007A', fontSize: 14, fontWeight: '900', marginRight: 6 },
  input: { flex: 1, color: '#E0F2FE', fontSize: 12, fontWeight: '500' },
  
  sendBtn: { width: 40, height: 40, backgroundColor: '#00F0FF', borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 5 }
});