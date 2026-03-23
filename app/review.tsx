import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    ImageBackground,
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

export default function ReviewScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    
    const [product, setProduct] = useState<any>(null);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 🚀 HÀM QUÉT DỮ LIỆU TỪ SERVER
    const fetchAllData = useCallback(async () => {
        if (!id) return;
        try {
            setLoading(true);
            const [resProd, resRev] = await Promise.all([
                fetch(`${API_BASE}/products/${id}`),
                fetch(`${API_BASE}/reviews`) 
            ]);
            
            const prodData = await resProd.json();
            const allRevData = await resRev.json();

            setProduct(prodData);
            const filtered = allRevData.filter((r: any) => String(r.productId) === String(id));
            setReviews(filtered.sort((a: any, b: any) => b.timestamp - a.timestamp));
        } catch (error) {
            console.error("Lỗi Radar hệ thống:", error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useFocusEffect(useCallback(() => { fetchAllData(); }, [fetchAllData]));

    // 🚀 HÀM GỬI REVIEW (ĐÃ FIX LỖI ĐỊNH DANH TÊN)
    const submitReview = async () => {
        if (!comment.trim()) {
            Alert.alert("CẢNH BÁO", "Nội dung báo cáo không được để trống!");
            return;
        }

        try {
            setIsSubmitting(true);

            // 1. LẤY DỮ LIỆU TỪ STORAGE
            const rawUser = await AsyncStorage.getItem('user');
            const currentUser = rawUser ? JSON.parse(rawUser) : null;
            
            console.log("--- KIỂM TRA HỒ SƠ ĐẶC VỤ ---");
            console.log("Dữ liệu gốc từ máy:", currentUser);

            // 🚀 CHIẾN THUẬT LẤY TÊN (Dựa trên DB của sếp)
            // Lớp 1: Lấy username (Cho nick dang quang huy)
            // Lớp 2: Lấy name (Cho nick Thanh Tuan, May Le)
            // Lớp 3: Lấy email (Nếu 2 cái trên mất tích)
            const finalName = currentUser?.username || currentUser?.name || currentUser?.email || "AGENT_UNKNOWN";
            const finalId = currentUser?.id || "guest_" + Date.now();

            console.log("Tên quyết định hiển thị:", finalName);

            const newReview = {
                id: `rev_${Date.now()}`,
                productId: String(id),
                userId: finalId,
                userName: finalName, // <--- LƯU TÊN THẬT VÀO ĐÂY
                userAvatar: currentUser?.avatar || `https://i.pravatar.cc/150?u=${finalId}`,
                rating: rating,
                comment: comment.trim(),
                timestamp: Date.now()
            };

            const response = await fetch(`${API_BASE}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newReview)
            });

            if (response.ok) {
                // Tự động cập nhật Rating trung bình cho máy
                const updatedList = [newReview, ...reviews];
                const avg = updatedList.reduce((sum, r) => sum + r.rating, 0) / updatedList.length;
                await fetch(`${API_BASE}/products/${id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ rating: parseFloat(avg.toFixed(1)) })
                });

                setComment('');
                setRating(5);
                await fetchAllData(); 

                if (Platform.OS === 'web') window.alert(`🚀 Chào ${finalName}, dữ liệu đã nạp!`);
                else Alert.alert("THÀNH CÔNG", `Báo cáo của ${finalName} đã được lưu!`);
            }
        } catch (error) {
            Alert.alert("LỖI", "Mất kết nối với Trạm điều hành.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderReviewItem = ({ item }: { item: any }) => (
        <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Image source={{ uri: item.userAvatar }} style={styles.avatar} />
                    <View style={{ marginLeft: 12 }}>
                        {/* HIỂN THỊ userName CHÍNH XÁC */}
                        <Text style={styles.reviewerName}>{String(item.userName || "ANONYMOUS").toUpperCase()}</Text>
                        <Text style={styles.reviewDate}>
                            {new Date(item.timestamp).toLocaleDateString('vi-VN')}
                        </Text>
                    </View>
                </View>
                <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((s) => (
                        <MaterialCommunityIcons key={s} name="star" size={12} color={s <= item.rating ? "#00F0FF" : "rgba(255,255,255,0.1)"} />
                    ))}
                </View>
            </View>
            <Text style={styles.reviewText}>{item.comment}</Text>
        </View>
    );

    if (loading && reviews.length === 0) return <View style={styles.centered}><ActivityIndicator size="large" color="#00F0FF" /></View>;

    return (
        <KeyboardAvoidingView style={styles.rootContainer} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} style={styles.absoluteBg} imageStyle={{ opacity: 0.15 }} />
            <View style={styles.bgOverlay} />
            
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
                        <Ionicons name="chevron-back" size={24} color="#00F0FF" />
                    </TouchableOpacity>
                    <View style={{alignItems: 'center'}}>
                        <Text style={styles.headerTitle}>:: COMBAT_LOGS ::</Text>
                        {product && <Text style={styles.headerSub}>{product.name}</Text>}
                    </View>
                    <TouchableOpacity onPress={fetchAllData} style={styles.iconBtn}>
                        <MaterialCommunityIcons name="sync" size={20} color="#00F0FF" />
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={reviews}
                    keyExtractor={(item) => item.id}
                    renderItem={renderReviewItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={
                        <View style={styles.inputSection}>
                            <Text style={styles.sectionTitle}>[ GỬI BÁO CÁO MỚI ]</Text>
                            <View style={styles.ratingSelector}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <TouchableOpacity key={star} onPress={() => setRating(star)} style={{padding: 5}}>
                                        <MaterialCommunityIcons 
                                            name="star" 
                                            size={35} 
                                            color={star <= rating ? "#FF007A" : "rgba(255, 255, 255, 0.1)"} 
                                            style={star <= rating && { shadowColor: '#FF007A', shadowOpacity: 0.8, shadowRadius: 10 }}
                                        />
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={[styles.input, Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}]}
                                    placeholder="Viết nhận xét của sếp..."
                                    placeholderTextColor="#47627D"
                                    value={comment}
                                    onChangeText={setComment}
                                    multiline
                                />
                            </View>
                            <TouchableOpacity 
                                style={[styles.submitBtn, (!comment.trim() || isSubmitting) && { opacity: 0.5 }]} 
                                onPress={submitReview} 
                                disabled={isSubmitting || !comment.trim()}
                            >
                                {isSubmitting ? <ActivityIndicator color="#050914" /> : <Text style={styles.submitBtnText}>TRUYỀN TẢI DỮ LIỆU</Text>}
                            </TouchableOpacity>
                        </View>
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <MaterialCommunityIcons name="comment-off-outline" size={50} color="#47627D" />
                            <Text style={styles.emptyText}>CHƯA CÓ DỮ LIỆU ĐÁNH GIÁ TỪ CÁC ĐẶC VỤ.</Text>
                        </View>
                    }
                />
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    rootContainer: { flex: 1, backgroundColor: '#02040a' },
    absoluteBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
    bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(2, 4, 10, 0.93)' },
    container: { flex: 1 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(0, 240, 255, 0.2)' },
    iconBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(0, 240, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
    headerTitle: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
    headerSub: { color: '#00F0FF', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginTop: 2 },
    listContent: { padding: 20, paddingBottom: 100 },
    inputSection: { backgroundColor: 'rgba(10, 20, 35, 0.7)', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)', marginBottom: 30 },
    sectionTitle: { color: '#8A9EAB', fontSize: 11, fontWeight: '900', letterSpacing: 2, marginBottom: 15 },
    ratingSelector: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginBottom: 20 },
    inputWrapper: { backgroundColor: 'rgba(0, 0, 0, 0.5)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)', padding: 15, marginBottom: 20 },
    input: { color: '#FFF', fontSize: 13, minHeight: 80, textAlignVertical: 'top' },
    submitBtn: { backgroundColor: '#00F0FF', height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 10 },
    submitBtnText: { color: '#050914', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
    reviewCard: { backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 18, borderRadius: 16, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
    reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: '#00F0FF' },
    reviewerName: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
    reviewDate: { color: '#5C6B7B', fontSize: 9, marginTop: 2 },
    starsRow: { flexDirection: 'row' },
    reviewText: { color: '#E0F2FE', fontSize: 13, lineHeight: 22, opacity: 0.9 },
    emptyState: { alignItems: 'center', marginTop: 50 },
    emptyText: { color: '#47627D', textAlign: 'center', fontSize: 12, fontWeight: 'bold', letterSpacing: 1 }
});