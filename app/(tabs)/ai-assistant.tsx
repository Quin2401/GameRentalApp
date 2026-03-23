import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { GoogleGenerativeAI } from '@google/generative-ai';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const GEMINI_API_KEY = "AIzaSyAZzgQPMRoP6XzAg3GJJTaEYFsTjD2L28s";
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

interface AIChatWidgetProps {
  onClose: () => void;
}

export default function AIChatWidget({ onClose }: AIChatWidgetProps) {
  const flatListRef = useRef<FlatList>(null);
  
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    { 
      id: 'msg-init', 
      text: 'Cyber-Link v2.5 sẵn sàng phục vụ Sếp!', 
      isBot: true 
    }
  ]);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMsg = { id: `user-${Date.now()}`, text: inputText.trim(), isBot: false };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const prompt = `Bạn là Cyber-Link, AI của ứng dụng GameRent. Trả lời cực kỳ ngắn gọn (dưới 2 câu), thân thiện, gọi người dùng là "Sếp". Lệnh: ${userMsg.text}`;
      
      const result = await model.generateContent(prompt);
      const botMsg = { id: `bot-${Date.now()}`, text: result.response.text(), isBot: true };
      setMessages(prev => [...prev, botMsg]);

    } catch (error: any) {
      setMessages(prev => [...prev, { id: `err-${Date.now()}`, text: `🚨 LỖI: ${error.message}`, isBot: true }]);
    } finally {
      setIsTyping(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 200);
    }
  };

  return (
    <View style={styles.floatingWidget}>
      {/* HEADER WIDGET NHỎ */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MaterialCommunityIcons name="robot-outline" size={16} color="#1E90FF" style={{marginRight: 6}} />
          <Text style={styles.headerTitle}>CYBER-LINK</Text>
        </View>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Ionicons name="close-circle" size={24} color="#5C6B7B" />
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        style={{ flex: 1 }} 
        contentContainerStyle={styles.chatList}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={[styles.messageRow, item.isBot ? styles.botRow : styles.userRow]}>
            <View style={[styles.bubble, item.isBot ? styles.botBubble : styles.userBubble]}>
              <Text style={[styles.msgText, item.isBot ? styles.botText : styles.userText]}>{item.text}</Text>
            </View>
          </View>
        )}
      />

      {isTyping && (
        <View style={styles.typingIndicator}>
          <ActivityIndicator color="#1E90FF" size="small" />
          <Text style={styles.typingText}>Đang xử lý...</Text>
        </View>
      )}

      {/* KHUNG NHẬP LIỆU BÊN DƯỚI */}
      <View style={styles.inputArea}>
        <TextInput
          style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]}
          placeholder="Nhập lệnh..."
          placeholderTextColor="#5C6B7B"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity 
          style={[styles.sendBtn, !inputText.trim() && { opacity: 0.5 }]} 
          onPress={sendMessage}
          disabled={!inputText.trim()}
        >
          <MaterialCommunityIcons name="send" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingWidget: { 
    position: 'absolute', 
    bottom: 80, 
    right: 20, 
    width: '25%',         
    height: '45%',        
    minWidth: 280,        
    minHeight: 350,       
    backgroundColor: '#0B121D', 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: 'rgba(30, 144, 255, 0.4)',
    overflow: 'hidden',
    shadowColor: '#00F0FF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 15,
    zIndex: 99999 
  },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 15, 
    paddingVertical: 12, 
    backgroundColor: '#151E28', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(30, 144, 255, 0.2)' 
  },
  headerTitle: { color: '#1E90FF', fontSize: 13, fontWeight: 'bold', letterSpacing: 1 },
  closeBtn: { padding: 2 },
  chatList: { padding: 12, paddingBottom: 25 },
  
  // 🚀 ĐÃ SỬA: Thêm flexShrink: 1 để row tự co lại không đẩy tràn màn hình
  messageRow: { 
    flexDirection: 'row', 
    marginBottom: 10, 
    maxWidth: '90%', 
    flexShrink: 1 
  },
  botRow: { alignSelf: 'flex-start' },
  userRow: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  
  // 🚀 ĐÃ SỬA: Thêm flexShrink: 1 cho bong bóng chat
  bubble: { 
    padding: 10, 
    borderRadius: 12, 
    flexShrink: 1 
  },
  botBubble: { backgroundColor: '#151E28', borderTopLeftRadius: 4, borderWidth: 1, borderColor: 'rgba(30, 144, 255, 0.2)' },
  userBubble: { backgroundColor: '#1E90FF', borderTopRightRadius: 4 },
  
  // 🚀 ĐÃ SỬA: Ép chữ phải co lại và rớt dòng nếu quá dài
  msgText: { 
    fontSize: 13, 
    lineHeight: 18, 
    flexShrink: 1, 
    flexWrap: 'wrap' 
  },
  botText: { color: '#E2E8F0' },
  userText: { color: '#FFF', fontWeight: '600' },
  
  typingIndicator: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 10 },
  typingText: { color: '#5C6B7B', fontSize: 10, marginLeft: 8, fontStyle: 'italic' },
  inputArea: { flexDirection: 'row', padding: 10, backgroundColor: '#151E28', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(30, 144, 255, 0.1)' },
  input: { flex: 1, color: '#FFF', fontSize: 13, paddingHorizontal: 12, height: 40, backgroundColor: '#0B121D', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(30, 144, 255, 0.3)' },
  sendBtn: { width: 40, height: 40, backgroundColor: '#1E90FF', borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 8 }
});