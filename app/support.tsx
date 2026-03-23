import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  Easing,
  ImageBackground,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function SupportScreen() {
  const router = useRouter();
  const dotPulse = useRef(new Animated.Value(1)).current;

  // Hiệu ứng nhấp nháy đèn báo Radar
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulse, { toValue: 0.3, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(dotPulse, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
      ])
    ).start();
  }, []);

  // 🚀 CHUYỂN HƯỚNG SANG TRANG CHAT
  const handleCallSupport = () => {
    router.push('/chat' as any);
  };

  const handleEmailSupport = () => {
    Alert.alert("✉️ TRANSMISSION", "Mở hệ thống gửi tín hiệu (Email) tới: support@gamerent.sys");
  };

  const faqs = [
    { id: '1', q: "Làm sao để gia hạn thời gian thuê?", a: "Truy cập [ COMBAT LOGS ] -> Chọn đơn hàng -> Bấm [ GIA HẠN THỜI GIAN ]." },
    { id: '2', q: "Thiết bị gặp sự cố kỹ thuật?", a: "Ngắt kết nối điện ngay lập tức. Bấm gọi S.O.S để Drone của chúng tôi đến thu hồi và đổi máy mới trong 2h." },
    { id: '3', q: "Chính sách đền bù khi trầy xước?", a: "Hệ thống có quét Laser ngoại hình trước khi giao. Các vết xước nhỏ được miễn trừ. Nứt vỡ sẽ trừ vào điểm Tín dụng." },
    { id: '4', q: "Tôi muốn hủy nhiệm vụ (Hủy đơn)?", a: "Có thể hủy trước khi Drone cất cánh (Miễn phí). Đơn đang giao sẽ mất 20% phí vận chuyển." }
  ];

  return (
    <View style={styles.rootContainer}>
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} 
        style={styles.absoluteBg} 
        imageStyle={{ opacity: 0.15 }}
      />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="chevron-back" size={24} color="#00F0FF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>:: S.O.S_BEACON ::</Text>
          <View style={{ width: 42 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* BẢNG TRẠNG THÁI */}
          <View style={styles.statusBox}>
            <View style={styles.cornerTL} /><View style={styles.cornerTR} />
            <View style={styles.cornerBL} /><View style={styles.cornerBR} />
            
            <View style={styles.statusHeader}>
              <MaterialCommunityIcons name="radar" size={24} color="#00F0FF" />
              <View style={{ marginLeft: 15, flex: 1 }}>
                <Text style={styles.statusTitle}>MAINFRAME STATUS</Text>
                <Text style={styles.statusText}>ALL SYSTEMS NOMINAL</Text>
              </View>
              <Animated.View style={[styles.pulseDot, { opacity: dotPulse }]} />
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.statsRow}>
              <View style={styles.statCol}>
                <Text style={styles.statLabel}>SERVER</Text>
                <Text style={styles.statValueOK}>ONLINE</Text>
              </View>
              <View style={styles.statCol}>
                <Text style={styles.statLabel}>PING</Text>
                <Text style={styles.statValue}>14ms</Text>
              </View>
              <View style={styles.statCol}>
                <Text style={styles.statLabel}>DRONES</Text>
                <Text style={styles.statValue}>STANDBY</Text>
              </View>
            </View>
          </View>

          {/* KÊNH LIÊN LẠC */}
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="satellite-uplink" size={16} color="#00F0FF" style={{marginRight: 8}} />
            <Text style={styles.sectionTitle}>[ DIRECT_UPLINKS ]</Text>
          </View>

          <View style={styles.commsContainer}>
            <TouchableOpacity style={styles.commCardRed} onPress={handleCallSupport} activeOpacity={0.8}>
              <MaterialCommunityIcons name="phone-in-talk" size={28} color="#FF007A" />
              <View style={{ marginLeft: 15, flex: 1 }}>
                <Text style={styles.commTitleRed}>EMERGENCY HOTLINE</Text>
                <Text style={styles.commSubtitle}>Kết nối mã hóa 256-bit tới Admin</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.commCardCyan} onPress={handleEmailSupport} activeOpacity={0.8}>
              <MaterialCommunityIcons name="email-fast-outline" size={28} color="#00F0FF" />
              <View style={{ marginLeft: 15, flex: 1 }}>
                <Text style={styles.commTitleCyan}>TRANSMIT DATA</Text>
                <Text style={styles.commSubtitle}>Gửi báo cáo sự cố qua hệ thống</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* FAQ */}
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="database-search-outline" size={16} color="#00F0FF" style={{marginRight: 8}} />
            <Text style={styles.sectionTitle}>[ KNOWLEDGE_BASE ]</Text>
          </View>

          <View style={styles.faqContainer}>
            {faqs.map((faq, index) => (
              <TouchableOpacity key={faq.id} style={styles.faqItem} activeOpacity={0.7}>
                <View style={styles.faqHeader}>
                  <MaterialCommunityIcons name="chevron-right-box-outline" size={20} color="#00F0FF" />
                  <Text style={styles.faqQuestion}>{faq.q}</Text>
                </View>
                <Text style={styles.faqAnswer}>{faq.a}</Text>
                {index < faqs.length - 1 && <View style={styles.faqDivider} />}
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: '#02040a' },
  absoluteBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(2, 4, 10, 0.85)' },
  container: { flex: 1, backgroundColor: 'transparent' },
  
  scrollContent: { paddingBottom: 20 },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(0, 240, 255, 0.15)' },
  iconBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(0, 240, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  headerTitle: { color: '#00F0FF', fontSize: 16, fontWeight: '900', letterSpacing: 2 },

  statusBox: { marginHorizontal: 20, marginTop: 20, backgroundColor: 'rgba(10, 20, 35, 0.6)', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.2)', position: 'relative' },
  cornerTL: { position: 'absolute', top: -1, left: -1, width: 20, height: 20, borderTopWidth: 2, borderLeftWidth: 2, borderColor: '#00F0FF', borderTopLeftRadius: 16 },
  cornerTR: { position: 'absolute', top: -1, right: -1, width: 20, height: 20, borderTopWidth: 2, borderRightWidth: 2, borderColor: '#00F0FF', borderTopRightRadius: 16 },
  cornerBL: { position: 'absolute', bottom: -1, left: -1, width: 20, height: 20, borderBottomWidth: 2, borderLeftWidth: 2, borderColor: '#00F0FF', borderBottomLeftRadius: 16 },
  cornerBR: { position: 'absolute', bottom: -1, right: -1, width: 20, height: 20, borderBottomWidth: 2, borderRightWidth: 2, borderColor: '#00F0FF', borderBottomRightRadius: 16 },
  
  statusHeader: { flexDirection: 'row', alignItems: 'center' },
  statusTitle: { color: '#8A9EAB', fontSize: 10, fontWeight: 'bold', letterSpacing: 2, marginBottom: 4 },
  statusText: { color: '#00F0FF', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  pulseDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#00F0FF', shadowColor: '#00F0FF', shadowOpacity: 1, shadowRadius: 8 },
  
  divider: { height: 1, backgroundColor: 'rgba(0, 240, 255, 0.2)', marginVertical: 15 },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statCol: { flex: 1, alignItems: 'center' },
  statLabel: { color: '#47627D', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 5 },
  statValue: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  statValueOK: { color: '#00C853', fontSize: 14, fontWeight: '900', textShadowColor: '#00C853', textShadowRadius: 10 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 30, marginBottom: 15 },
  sectionTitle: { color: '#00F0FF', fontSize: 12, fontWeight: '900', letterSpacing: 2 },

  commsContainer: { paddingHorizontal: 20, gap: 15 },
  commCardRed: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 0, 122, 0.08)', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: 'rgba(255, 0, 122, 0.4)' },
  commTitleRed: { color: '#FF007A', fontSize: 15, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
  
  commCardCyan: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 240, 255, 0.08)', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  commTitleCyan: { color: '#00F0FF', fontSize: 15, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
  
  commSubtitle: { color: '#8A9EAB', fontSize: 11 },

  faqContainer: { marginHorizontal: 20, backgroundColor: 'rgba(10, 20, 35, 0.5)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)' },
  faqItem: { padding: 20 },
  faqHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  faqQuestion: { color: '#FFF', fontSize: 13, fontWeight: 'bold', marginLeft: 10, flex: 1, lineHeight: 20 },
  faqAnswer: { color: '#8A9EAB', fontSize: 12, marginTop: 10, marginLeft: 30, lineHeight: 20 },
  faqDivider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.05)', marginTop: 20, marginBottom: -10, marginHorizontal: 30 }
});