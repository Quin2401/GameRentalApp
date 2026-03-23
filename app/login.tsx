import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Google from 'expo-auth-session/providers/google';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Easing, Image, ImageBackground, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

const { height } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const isWeb = Platform.OS === 'web';
  const dynamicInputStyle = isWeb ? { outlineStyle: 'none' as any } : {};

  // 🚀 CẤU HÌNH GOOGLE LOGIN
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: '74073040934-7gnc9d3fv593nrc5n6q39lcbnplr7bl4.apps.googleusercontent.com',
    androidClientId: '74073040934-7gnc9d3fv593nrc5n6q39lcbnplr7bl4.apps.googleusercontent.com',
    iosClientId: '74073040934-7gnc9d3fv593nrc5n6q39lcbnplr7bl4.apps.googleusercontent.com',
  });

  // ANIMATION STATES
  const flickerAnim = useRef(new Animated.Value(1)).current; 
  const buttonAnim = useRef(new Animated.Value(1)).current;  
  const dragonOrbitAnim = useRef(new Animated.Value(0)).current;
  const scannerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const flickerSequence = () => {
      Animated.sequence([
        Animated.timing(flickerAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 0.7, duration: 50, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 0.9, duration: 80, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start(() => {
        setTimeout(flickerSequence, Math.random() * 2000 + 1000);
      });
    };
    flickerSequence();

    Animated.loop(
      Animated.sequence([
        Animated.timing(buttonAnim, { toValue: 1.03, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(buttonAnim, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    const flyDragon = () => {
      dragonOrbitAnim.setValue(0);
      Animated.timing(dragonOrbitAnim, {
        toValue: 1, duration: 4000, easing: Easing.linear, useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) flyDragon(); 
      });
    };
    flyDragon();

    const runScanner = () => {
      scannerAnim.setValue(0);
      Animated.timing(scannerAnim, {
        toValue: 1, duration: 3500, easing: Easing.linear, useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) runScanner();
      });
    };
    runScanner();

    return () => {
      flickerAnim.stopAnimation();
      buttonAnim.stopAnimation();
      dragonOrbitAnim.stopAnimation();
      scannerAnim.stopAnimation();
    };
  }, []);

  const spin = dragonOrbitAnim.interpolate({
    inputRange: [0, 1], outputRange: ['0deg', '360deg']
  });

  const scannerTranslate = scannerAnim.interpolate({
    inputRange: [0, 1], outputRange: [-200, height + 200]
  });

  // 🚀 XỬ LÝ KẾT QUẢ TỪ GOOGLE
  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      fetchGoogleUserInfo(authentication?.accessToken);
    }
  }, [response]);

  const fetchGoogleUserInfo = async (token: string | undefined) => {
    if (!token) return;
    try {
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', { headers: { Authorization: `Bearer ${token}` } });
      const googleUser = await res.json();
      const dbRes = await fetch(`http://localhost:3000/users?email=${encodeURIComponent(googleUser.email)}`);
      const existingUsers = await dbRes.json();
      let userData;

      if (existingUsers.length > 0) {
        userData = existingUsers[0];
      } else {
        const newUser = {
          id: `gg_${Date.now()}`, name: googleUser.name, email: googleUser.email, password: "google_sso_user", role: "customer", avatar: googleUser.picture
        };
        const createRes = await fetch('http://localhost:3000/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newUser) });
        userData = await createRes.json();
      }

      await AsyncStorage.setItem('userId', userData.id.toString());
      await AsyncStorage.setItem('userRole', userData.role);
      Alert.alert("TRUY CẬP THÀNH CÔNG", `Uplink established: ${userData.name || userData.email}`);
      router.replace('/(tabs)' as any);
    } catch (error) { Alert.alert("LỖI KẾT NỐI", "Không thể đồng bộ dữ liệu Google!"); }
  };

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    if (!cleanEmail || !cleanPassword) { Alert.alert("HỆ THỐNG", "Vui lòng nhập EMAIL_ID và ACCESS_CODE!"); return; }
    
    try {
      const response = await fetch(`http://localhost:3000/users?email=${encodeURIComponent(cleanEmail)}`);
      const users = await response.json();
      
      if (users && users.length > 0) {
        const foundUser = users[0];
        if (foundUser.password === cleanPassword) {
          await AsyncStorage.setItem('userId', foundUser.id.toString());
          await AsyncStorage.setItem('userRole', foundUser.role);
          const displayName = foundUser.username || foundUser.name || "User";
          
          if (foundUser.role === 'admin') {
            Alert.alert("TRUY CẬP THÀNH CÔNG", `Xin chào Sếp ${displayName}!`);
            router.replace('/(admin)' as any); 
          } else {
            Alert.alert("TRUY CẬP THÀNH CÔNG", `Chào mừng ${displayName}!`);
            router.replace('/(tabs)' as any);
          }
        } else { Alert.alert("TỪ CHỐI", "ACCESS_CODE không chính xác!"); }
      } else { Alert.alert("TỪ CHỐI", "EMAIL_ID này không tồn tại!"); }
    } catch (error) { Alert.alert("LỖI KẾT NỐI", "Không thể liên lạc với Mainframe!"); }
  };

  return (
    <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop' }} style={styles.container} blurRadius={12} >
      <View style={styles.bgOverlay} />

      {/* LỚP PHỦ DỮ LIỆU CHI TIẾT */}
      <View style={styles.detailOverlay} pointerEvents="none">
        <View style={styles.dataColLeft}>
          <Text style={styles.techText}>ACCESS_NODE_ALPHA</Text>
          <Text style={styles.techText}>AUTH_VER_7.1</Text>
          <Text style={styles.techText}>LINK_STATUS_SECURE</Text>
          <Text style={styles.techText}>H.U.D._DENSITY_MAX</Text>
          <View style={styles.divider} />
          <Text style={styles.techTextNumber}>X: -1109.4</Text>
          <Text style={styles.techTextNumber}>Y: +108.0</Text>
          <View style={styles.verticalRuler} />
        </View>

        <View style={styles.dataColRight}>
          <Text style={styles.techTextNumber}>1982.382</Text>
          <Text style={styles.techTextNumber}>2089.095</Text>
          <View style={styles.divider} />
          <Text style={styles.techText}>TARGET_LOCKED</Text>
          <Text style={styles.techText}>SYS_STABILITY: 99%</Text>
          <View style={styles.audioWaveform}>
            {[...Array(8)].map((_, i) => <View key={i} style={[styles.waveBar, { height: Math.random() * 15 + 5 }]} /> )}
          </View>
        </View>
      </View>

      <Animated.View style={[styles.hudTopLeft, { opacity: flickerAnim }]} pointerEvents="none">
        <View style={styles.hudDot} />
        <Text style={styles.hudTextTop}>SYS.RDY_v2.0.4</Text>
      </Animated.View>
      
      <Animated.View style={[styles.hudBottomRight, { opacity: flickerAnim }]} pointerEvents="none">
        <Text style={styles.hudTextTop}>UPLINK // SECURE</Text>
      </Animated.View>
      
      <View style={styles.header} pointerEvents="none">
        <Animated.View style={{ opacity: flickerAnim }}>
          <Text style={styles.logoMain}>GAME<Text style={styles.logoHighlight}>RENT</Text></Text>
        </Animated.View>
        <Animated.View style={{ opacity: flickerAnim }}>
          <Text style={styles.subLogo}>SYSTEM INITIALIZED</Text>
        </Animated.View>
      </View>

      <View style={styles.controllerContainer}>
        {/* LỚP 1: TAY CẦM (Z-Index: 1) */}
        <Image source={{ uri: 'https://linhkienstore.vn/plugins/responsive_filemanager/source/gamesir%20T4%20pro/Tay-cam-choi-game-Gamesir-T4-Pro%20(9).jpg' }} style={styles.controllerImage} />
        
        {/* LỚP 2: TIA LASER QUÉT (Z-Index: 2) - Nằm sau lưng Form */}
        <Animated.View style={[styles.scannerLine, { transform: [{ translateY: scannerTranslate }] }]} pointerEvents="none" />

        <View style={styles.boxWrapper}>
            {/* LỚP 2.5: VÒNG RADAR (Z-Index: 2.5) - Chạy phía sau lưng Form */}
            <Animated.View style={[styles.dragonOrbit, { transform: [{ rotate: spin }] }]} pointerEvents="none">
                <MaterialCommunityIcons name="crosshairs-gps" size={30} color="rgba(13, 127, 242, 0.4)" style={styles.theDragon} />
            </Animated.View>

            {/* LỚP 3: KHUNG ĐĂNG NHẬP ĐEN ĐẶC (Z-Index: 3) - Che khuất mọi thứ bên dưới */}
            <View style={[styles.hologramBox, isWeb && styles.webBlur]}>
                <View style={styles.cornerTL} /><View style={styles.cornerTLInner} />
                <View style={styles.cornerTR} /><View style={styles.cornerTRInner} />
                <View style={styles.cornerBL} /><View style={styles.cornerBLInner} />
                <View style={styles.cornerBR} /><View style={styles.cornerBRInner} />

                <Text style={styles.authTitle}>:: AUTHENTICATION ::</Text>
                
                <View style={styles.form}>
                    <View style={styles.inputWrapper}>
                        <MaterialCommunityIcons name="email-outline" size={14} color="#0d7ff2" style={styles.inputIcon} />
                        <TextInput style={[styles.input, dynamicInputStyle]} placeholder=">_ ENTER_EMAIL" placeholderTextColor="#47627d" value={email} onChangeText={setEmail} autoCapitalize="none" />
                    </View>
                    
                    <View style={styles.inputWrapper}>
                        <MaterialCommunityIcons name="lock-outline" size={14} color="#0d7ff2" style={styles.inputIcon} />
                        <TextInput style={[styles.input, dynamicInputStyle]} placeholder=">_ ACCESS_CODE" placeholderTextColor="#47627d" secureTextEntry value={password} onChangeText={setPassword} />
                    </View>

                    <Animated.View style={{ transform: [{ scale: buttonAnim }] }}>
                        <TouchableOpacity style={styles.sessionBtn} onPress={handleLogin} activeOpacity={0.8}>
                            <View style={styles.btnAccentLine} />
                            <Text style={styles.sessionBtnText}>[ START ]</Text>
                            <View style={styles.btnAccentLine} />
                        </TouchableOpacity>
                    </Animated.View>

                    <TouchableOpacity style={styles.googleBtn} disabled={!request} onPress={() => promptAsync()} activeOpacity={0.8}>
                      <View style={styles.btnAccentLineRed} />
                      <MaterialCommunityIcons name="google" size={14} color="#ff4444" style={{marginRight: 6}} />
                      <Text style={styles.googleBtnText}>GOOGLE UPLINK</Text>
                      <View style={styles.btnAccentLineRed} />
                    </TouchableOpacity>
                </View>

                <View style={styles.footerLinks}>
                    <TouchableOpacity onPress={() => router.push('/forgot')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                        <Text style={styles.linkLeft}>_FORGOT?</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => router.push('/register')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                        <Text style={styles.linkRight}>NEW_RECRUIT_</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#02040a', alignItems: 'center', justifyContent: 'center' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(2, 4, 10, 0.85)' },
  
  detailOverlay: { ...StyleSheet.absoluteFillObject, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: '25%', zIndex: 1 },
  dataColLeft: { alignItems: 'flex-start', opacity: 0.6 },
  dataColRight: { alignItems: 'flex-end', opacity: 0.6 },
  techText: { color: '#0d7ff2', fontSize: 8, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', marginBottom: 6, letterSpacing: 1 },
  techTextNumber: { color: '#47627d', fontSize: 9, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', marginBottom: 4 },
  divider: { width: 40, height: 1, backgroundColor: 'rgba(13, 127, 242, 0.4)', marginVertical: 10 },
  verticalRuler: { width: 1, height: 100, backgroundColor: 'rgba(13, 127, 242, 0.2)', marginTop: 10, marginLeft: 10 },
  audioWaveform: { flexDirection: 'row', alignItems: 'flex-end', height: 25, marginTop: 15, gap: 3 },
  waveBar: { width: 3, backgroundColor: '#0d7ff2', opacity: 0.8 },
  
  hudTopLeft: { position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40, left: 20, flexDirection: 'row', alignItems: 'center', zIndex: 5 },
  hudBottomRight: { position: 'absolute', bottom: 30, right: 20, zIndex: 5 },
  hudDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#0d7ff2', marginRight: 8, shadowColor: '#0d7ff2', shadowOpacity: 1, shadowRadius: 5 },
  hudTextTop: { color: '#0d7ff2', fontSize: 10, fontWeight: 'bold', letterSpacing: 2, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },

  header: { alignItems: 'center', marginBottom: 15, zIndex: 10 },
  logoMain: { fontSize: 42, fontWeight: '900', color: '#fff', letterSpacing: 6, textShadowColor: 'rgba(13,127,242,0.9)', textShadowRadius: 20 },
  logoHighlight: { color: '#0d7ff2' },
  subLogo: { color: '#0d7ff2', fontSize: 9, letterSpacing: 6, fontWeight: 'bold', marginTop: 5, opacity: 0.8 },
  
  controllerContainer: { width: '100%', maxWidth: 600, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10 },
  controllerImage: { width: '100%', height: '100%', resizeMode: 'contain', opacity: 0.9, zIndex: 1 },
  
  // 🚀 LỚP QUÉT LASER ĐÃ CHUI XUỐNG DƯỚI BOX VÀ MỞ RỘNG
  scannerLine: { position: 'absolute', top: 0, left: '-50%', width: '200%', height: 2, backgroundColor: '#0d7ff2', shadowColor: '#0d7ff2', shadowOpacity: 1, shadowRadius: 10, elevation: 10, zIndex: 2 },
  
  boxWrapper: { position: 'absolute', top: '25%', width: 250, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  dragonOrbit: { position: 'absolute', width: 290, height: 290, alignItems: 'center', justifyContent: 'flex-start', zIndex: 1, borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.1)', borderRadius: 145 }, 
  theDragon: { textShadowColor: '#0d7ff2', textShadowRadius: 10, marginTop: -15 },
  
  // 🚀 NỀN ĐEN ĐẶC ĐỂ CHE LẤP LASER & RADAR
  hologramBox: { width: '100%', backgroundColor: '#04070b', paddingHorizontal: 16, paddingVertical: 20, zIndex: 3, borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.3)', shadowColor: '#0d7ff2', shadowOpacity: 0.3, shadowRadius: 20 },
  webBlur: { ...Platform.select({ web: { backdropFilter: 'blur(12px)' } as any }) },
  
  cornerTL: { position: 'absolute', top: -2, left: -2, width: 20, height: 20, borderTopWidth: 2, borderLeftWidth: 2, borderColor: '#0d7ff2' },
  cornerTLInner: { position: 'absolute', top: 3, left: 3, width: 8, height: 8, borderTopWidth: 1, borderLeftWidth: 1, borderColor: 'rgba(13, 127, 242, 0.5)' },
  cornerTR: { position: 'absolute', top: -2, right: -2, width: 20, height: 20, borderTopWidth: 2, borderRightWidth: 2, borderColor: '#0d7ff2' },
  cornerTRInner: { position: 'absolute', top: 3, right: 3, width: 8, height: 8, borderTopWidth: 1, borderRightWidth: 1, borderColor: 'rgba(13, 127, 242, 0.5)' },
  cornerBL: { position: 'absolute', bottom: -2, left: -2, width: 20, height: 20, borderBottomWidth: 2, borderLeftWidth: 2, borderColor: '#0d7ff2' },
  cornerBLInner: { position: 'absolute', bottom: 3, left: 3, width: 8, height: 8, borderBottomWidth: 1, borderLeftWidth: 1, borderColor: 'rgba(13, 127, 242, 0.5)' },
  cornerBR: { position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderBottomWidth: 2, borderRightWidth: 2, borderColor: '#0d7ff2' },
  cornerBRInner: { position: 'absolute', bottom: 3, right: 3, width: 8, height: 8, borderBottomWidth: 1, borderRightWidth: 1, borderColor: 'rgba(13, 127, 242, 0.5)' },

  authTitle: { color: '#0d7ff2', fontSize: 10, fontWeight: '900', textAlign: 'center', letterSpacing: 2, marginBottom: 18, textShadowColor: '#0d7ff2', textShadowRadius: 5 },
  form: { width: '100%' },
  
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.7)', borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.2)', borderLeftWidth: 3, borderLeftColor: '#0d7ff2', marginBottom: 12, height: 40, paddingHorizontal: 12 },
  inputIcon: { marginRight: 10, opacity: 0.9 },
  input: { flex: 1, color: '#e0f2fe', fontSize: 11, height: '100%', fontWeight: '600', letterSpacing: 1.5 },
  
  sessionBtn: { flexDirection: 'row', backgroundColor: 'rgba(13, 127, 242, 0.2)', borderWidth: 1, borderColor: '#0d7ff2', height: 40, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 5, shadowColor: '#0d7ff2', shadowOpacity: 0.6, shadowRadius: 10 },
  btnAccentLine: { width: 12, height: 2, backgroundColor: '#0d7ff2' },
  sessionBtnText: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 3, textShadowColor: '#0d7ff2', textShadowRadius: 8 },
  
  googleBtn: { flexDirection: 'row', backgroundColor: 'rgba(219, 68, 55, 0.15)', borderWidth: 1, borderColor: '#ff4444', height: 40, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 12, shadowColor: '#ff4444', shadowOpacity: 0.4, shadowRadius: 8 },
  btnAccentLineRed: { width: 12, height: 2, backgroundColor: '#ff4444' },
  googleBtnText: { color: '#ff4444', fontSize: 11, fontWeight: '900', letterSpacing: 2 },

  footerLinks: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, paddingHorizontal: 2 },
  linkLeft: { color: '#47627d', fontSize: 9, fontWeight: 'bold', letterSpacing: 1.5 },
  linkRight: { color: '#0d7ff2', fontSize: 9, fontWeight: 'bold', letterSpacing: 1.5 }
});