import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    FlatList,
    Image,
    ImageBackground,
    Keyboard, // 🚀 THÊM IMPORT NÀY
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const API_BASE = "http://localhost:3000";

export default function AdminMessagesScreen() {
  const router = useRouter();
  
  // States quản lý dữ liệu
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  
  // State điều hướng nội bộ: null = Hiện danh sách Inbox | Có dữ liệu = Hiện phòng chat
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  // 🚀 STATE LẮNG NGHE BÀN PHÍM
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  // 🚀 RADAR QUÉT BÀN PHÍM MỞ/ĐÓNG
  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  // 🚀 FETCH DỮ LIỆU & RADAR QUÉT MỖI 2 GIÂY
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [msgRes, userRes] = await Promise.all([
          fetch(`${API_BASE}/messages`),
          fetch(`${API_BASE}/users`)
        ]);
        const msgData = await msgRes.json();
        const userData = await userRes.json();
        
        setMessages(msgData);
        setUsers(userData);
      } catch (error) {
        console.log("Lỗi kết nối trạm Radar:", error);
      }
    };

    fetchData();
    const radar = setInterval(fetchData, 2000);
    return () => clearInterval(radar);
  }, []);

  // 🚀 XỬ LÝ LOGIC: Gom nhóm tin nhắn theo từng User
  const getConversations = () => {
    const map = new Map();
    
    messages.forEach(msg => {
      const targetId = msg.senderId === 'admin' ? msg.receiverId : msg.senderId;
      
      if (targetId && targetId !== 'admin') {
        if (!map.has(targetId) || msg.timestamp > map.get(targetId).timestamp) {
          map.set(targetId, msg);
        }
      }
    });

    return Array.from(map.values()).map(lastMsg => {
      const targetId = lastMsg.senderId === 'admin' ? lastMsg.receiverId : lastMsg.senderId;
      const userInfo = users.find(u => String(u.id) === String(targetId)) || {};
      
      return {
        userId: targetId,
        userName: userInfo.name || userInfo.username || `AGENT_${String(targetId).substring(0,4)}`,
        userAvatar: userInfo.avatar || `https://i.pravatar.cc/150?u=${targetId}`,
        lastMessage: lastMsg.text,
        timestamp: lastMsg.timestamp,
        isUnread: lastMsg.receiverId === 'admin'
      };
    }).sort((a, b) => b.timestamp - a.timestamp);
  };

  const conversations = getConversations();

  // 🚀 HÀM GỬI TIN NHẮN TỪ ADMIN
  const sendMessage = async () => {
    if (!inputText.trim() || !selectedUser) return;

    const newMessage = {
      id: `msg_${Date.now()}`,
      senderId: 'admin',
      receiverId: selectedUser.userId,
      text: inputText.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');

    try {
      await fetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMessage)
      });
    } catch (error) {
      console.log("Lỗi gửi tin:", error);
    }
  };

  // 🚀 RENDER 1: DANH SÁCH INBOX
  const renderInboxItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.inboxCard} 
      activeOpacity={0.8}
      onPress={() => setSelectedUser(item)} 
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.userAvatar }} style={styles.avatar} />
        {item.isUnread && <View style={styles.unreadDot} />}
      </View>
      
      <View style={styles.inboxInfo}>
        <View style={styles.inboxHeader}>
          <Text style={[styles.inboxName, item.isUnread && { color: '#00F0FF' }]}>
            {item.userName.toUpperCase()}
          </Text>
          <Text style={styles.inboxTime}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <Text style={[styles.inboxSnippet, item.isUnread && { color: '#FFF', fontWeight: 'bold' }]} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // 🚀 RENDER 2: PHÒNG CHAT CHI TIẾT
  const renderChatMessage = ({ item }: { item: any }) => {
    const isAdmin = item.senderId === 'admin';

    return (
      <View style={[styles.msgWrapper, isAdmin ? styles.msgRight : styles.msgLeft]}>
        {!isAdmin && (
          <Image source={{ uri: selectedUser.userAvatar }} style={styles.chatAvatar} />
        )}
        <View style={[styles.msgBubble, isAdmin ? styles.bubbleAdmin : styles.bubbleUser]}>
          <Text style={styles.msgText}>{item.text}</Text>
          <Text style={styles.msgTime}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  // 🚀 TÍNH TOÁN KHOẢNG CÁCH CHO TAB BAR
  // Nếu bàn phím mở -> margin = 0 (bám sát bàn phím)
  // Nếu bàn phím đóng -> margin đẩy lên một khoảng bằng TabBar (88px cho iOS, 65px cho Android)
  const dynamicMarginBottom = isKeyboardVisible ? 0 : (Platform.OS === 'ios' ? 88 : 65);

  return (
    <View style={styles.rootContainer}>
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} 
        style={styles.absoluteBg} 
        imageStyle={{ opacity: 0.15 }}
      />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.container}>
        
        {/* HEADER ĐỘNG */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => selectedUser ? setSelectedUser(null) : router.back()} 
            style={styles.iconBtn}
          >
            <Ionicons name="chevron-back" size={24} color="#00E5FF" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              {selectedUser ? `CHANNEL: ${selectedUser.userName}` : ':: COMM_CENTER ::'}
            </Text>
            <Text style={styles.headerSub}>
              {selectedUser ? 'Kênh truyền dữ liệu mã hóa' : 'Trạm giám sát tín hiệu'}
            </Text>
          </View>
          
          <View style={{ width: 40 }} />
        </View>

        {/* RẼ NHÁNH GIAO DIỆN */}
        {!selectedUser ? (
          /* --- MÀN HÌNH INBOX --- */
          <FlatList
            data={conversations}
            keyExtractor={item => item.userId}
            renderItem={renderInboxItem}
            contentContainerStyle={styles.inboxList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="radar" size={50} color="rgba(0, 229, 255, 0.3)" />
                <Text style={styles.emptyText}>KHÔNG CÓ TÍN HIỆU ĐẦU VÀO</Text>
              </View>
            }
          />
        ) : (
          /* --- MÀN HÌNH CHAT --- */
          <KeyboardAvoidingView 
            style={{ flex: 1, marginBottom: dynamicMarginBottom }} // 🚀 ÁP DỤNG PHUỘC NHÚN Ở ĐÂY
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0} // Bù đắp Header
          >
            <FlatList
              ref={flatListRef}
              data={messages.filter(m => m.senderId === selectedUser.userId || m.receiverId === selectedUser.userId)}
              keyExtractor={item => item.id}
              renderItem={renderChatMessage}
              contentContainerStyle={styles.chatList}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
              showsVerticalScrollIndicator={false}
            />

            <View style={styles.inputSection}>
              <View style={styles.inputWrapper}>
                <Text style={styles.prompt}>{'>_'}</Text>
                <TextInput
                  style={[styles.input, Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}]}
                  placeholder="Gửi chỉ thị..."
                  placeholderTextColor="#47627D"
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={sendMessage}
                />
              </View>
              <TouchableOpacity 
                style={[styles.sendBtn, !inputText.trim() && { opacity: 0.5 }]} 
                onPress={sendMessage}
                disabled={!inputText.trim()}
              >
                <MaterialCommunityIcons name="send" size={20} color="#0B121D" style={{marginLeft: 4}} />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        )}

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: '#0B121D' },
  absoluteBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11, 18, 29, 0.88)' },
  container: { flex: 1, backgroundColor: 'transparent' },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(0, 229, 255, 0.15)' },
  iconBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0, 229, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.3)' },
  headerCenter: { alignItems: 'center' },
  headerTitle: { color: '#00E5FF', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  headerSub: { color: '#8A9EAB', fontSize: 10, marginTop: 2, fontWeight: 'bold' },

  // --- STYLES CHO INBOX ---
  inboxList: { padding: 20, gap: 15, paddingBottom: 120 }, // 🚀 Tăng padding đáy để không bị TabBar che mất tin nhắn cuối
  inboxCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(21, 30, 40, 0.7)', padding: 15, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
  avatarContainer: { position: 'relative', marginRight: 15 },
  avatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.3)' },
  unreadDot: { position: 'absolute', top: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: '#00E5FF', borderWidth: 2, borderColor: '#0B121D' },
  inboxInfo: { flex: 1 },
  inboxHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  inboxName: { color: '#FFF', fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },
  inboxTime: { color: '#5C6B7B', fontSize: 10, fontWeight: 'bold' },
  inboxSnippet: { color: '#8A9EAB', fontSize: 13 },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#5C6B7B', marginTop: 15, fontSize: 12, fontWeight: '900', letterSpacing: 2 },

  // --- STYLES CHO PHÒNG CHAT ---
  chatList: { padding: 20, gap: 15, flexGrow: 1 },
  msgWrapper: { flexDirection: 'row', width: '100%', alignItems: 'flex-end' },
  msgRight: { justifyContent: 'flex-end' },
  msgLeft: { justifyContent: 'flex-start' },
  chatAvatar: { width: 30, height: 30, borderRadius: 15, marginRight: 10, marginBottom: 5, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  msgBubble: { maxWidth: '75%', paddingHorizontal: 15, paddingVertical: 12, borderRadius: 16 },
  bubbleAdmin: { backgroundColor: 'rgba(0, 229, 255, 0.15)', borderBottomRightRadius: 4, borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.4)' },
  bubbleUser: { backgroundColor: 'rgba(21, 30, 40, 0.9)', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  msgText: { color: '#FFF', fontSize: 14, lineHeight: 20 },
  msgTime: { color: '#47627D', fontSize: 9, marginTop: 6, alignSelf: 'flex-end', fontWeight: 'bold' },

  inputSection: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: 'rgba(11, 18, 29, 0.95)', borderTopWidth: 1, borderTopColor: 'rgba(0, 229, 255, 0.15)' },
  inputWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.4)', borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.3)', height: 48, borderRadius: 14, paddingHorizontal: 15, marginRight: 12 },
  prompt: { color: '#00E5FF', fontSize: 16, fontWeight: '900', marginRight: 8 },
  input: { flex: 1, color: '#FFF', fontSize: 14, fontWeight: '500' },
  sendBtn: { width: 48, height: 48, backgroundColor: '#00E5FF', borderRadius: 14, justifyContent: 'center', alignItems: 'center', shadowColor: '#00E5FF', shadowOpacity: 0.4, shadowRadius: 8 }
});