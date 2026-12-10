import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFocusedInputScroll } from "../hooks/useFocusedInputScroll";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import { API_URL } from "../utils/api";

export default function RegisterScreen() {
  const { scrollRef, focusInput, blurInput, onLayout, onScroll, onContentSizeChange } = useFocusedInputScroll();
  const usernameInputRef = useRef<TextInput>(null);
  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Ketentuan password
  const checks = [
    {
      label: "Minimal 8 karakter",
      valid: password.length >= 8,
    },
    {
      label: "Mengandung huruf besar (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "Mengandung huruf kecil (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "Mengandung angka (0-9)",
      valid: /[0-9]/.test(password),
    },
    {
      label: "Mengandung simbol (!@#$, dll.)",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const passwordIsStrong =
    password.length > 0 && checks.every((item) => item.valid);

  // Registrasi ke backend FastAPI
  const handleRegister = async () => {
    if (
      !username.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert("Data belum lengkap", "Silakan isi semua kolom.");
      return;
    }

    const normalizedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      Alert.alert(
        "Email tidak valid",
        "Masukkan alamat email yang benar."
      );
      return;
    }

    if (!passwordIsStrong) {
      Alert.alert(
        "Password belum kuat",
        "Penuhi semua ketentuan password sebelum mendaftar."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password tidak cocok",
        "Password dan konfirmasi password harus sama."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          email: normalizedEmail,
          password: password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail =
          typeof data.detail === "string"
            ? data.detail
            : "Pendaftaran gagal. Periksa kembali data kamu.";

        Alert.alert("Registrasi gagal", detail);
        return;
      }

      Alert.alert(
        "Registrasi berhasil",
        "Akun berhasil dibuat. Silakan login menggunakan akun kamu.",
        [
          {
            text: "Login",
            onPress: () => router.replace("/login"),
          },
        ]
      );
    } catch {
      Alert.alert(
        "Koneksi gagal",
        "Tidak dapat terhubung ke server. Pastikan backend FastAPI aktif dan HP terhubung ke jaringan Wi-Fi yang sama dengan laptop."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/lettuce-login-bg.png")}
        style={styles.background}
      />

      <View style={styles.overlay} />

      <SafeAreaView style={styles.safeArea} edges={["top", "bottom", "left", "right"]}>
        <KeyboardAvoidingView style={styles.safeArea} behavior="padding">
          <ScrollView
            ref={scrollRef}
            onLayout={onLayout}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onContentSizeChange={onContentSizeChange}
            style={styles.safeArea}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            scrollsChildToFocus
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <View style={styles.logoWrapper}>
                <Image
                  source={require("../../assets/images/lettuce-logo.png")}
                  style={styles.logo}
                />
              </View>

              <Text style={styles.title}>Buat Akun Baru</Text>

              <Text style={styles.subtitle}>
                Daftar untuk mulai memantau kesehatan{"\n"}
                tanaman selada kamu
              </Text>

              <View style={styles.card}>
                <TextInput
                  ref={usernameInputRef}
                  onFocus={() => focusInput(usernameInputRef.current)}
                  onBlur={() => blurInput(usernameInputRef.current)}
                  placeholder="Username"
                  placeholderTextColor="#7A8F7D"
                  style={styles.input}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />

                <TextInput
                  ref={emailInputRef}
                  onFocus={() => focusInput(emailInputRef.current)}
                  onBlur={() => blurInput(emailInputRef.current)}
                  placeholder="Email"
                  placeholderTextColor="#7A8F7D"
                  keyboardType="email-address"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />

                {/* Password dengan ikon mata */}
                <View style={[styles.input, styles.passwordContainer]}>
                  <TextInput
                    ref={passwordInputRef}
                    onFocus={() => focusInput(passwordInputRef.current)}
                    onBlur={() => blurInput(passwordInputRef.current)}
                    placeholder="Password"
                    placeholderTextColor="#7A8F7D"
                    secureTextEntry={!showPassword}
                    style={styles.passwordInput}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                  />
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    disabled={loading}
                    style={styles.eyeButton}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    <SymbolView
                      name={showPassword
                        ? { ios: "eye.slash", android: "visibility_off", web: "visibility_off" }
                        : { ios: "eye", android: "visibility", web: "visibility" }}
                      size={22}
                      tintColor="#355A42"
                    />
                  </Pressable>
                </View>

                {/* Ketentuan muncul saat pengguna mulai mengetik */}
                {password.length > 0 && (
                  <View style={styles.passwordRules}>
                    <Text style={styles.rulesTitle}>
                      Ketentuan Password
                    </Text>

                    {checks.map((item, index) => (
                      <View style={styles.ruleRow} key={index}>
                        <Text
                          style={[
                            styles.ruleIcon,
                            {
                              color: item.valid ? "#238B45" : "#D93025",
                            },
                          ]}
                        >
                          {item.valid ? "✓" : "✕"}
                        </Text>

                        <Text
                          style={[
                            styles.ruleText,
                            {
                              color: item.valid ? "#238B45" : "#D93025",
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </View>
                    ))}

                    <Text
                      style={[
                        styles.strengthText,
                        {
                          color: passwordIsStrong ? "#238B45" : "#D93025",
                        },
                      ]}
                    >
                      {passwordIsStrong
                        ? "Password kuat"
                        : "Password belum memenuhi semua ketentuan"}
                    </Text>
                  </View>
                )}

                {/* Konfirmasi password dengan ikon mata tersendiri */}
                <View style={[styles.input, styles.passwordContainer]}>
                  <TextInput
                    ref={confirmPasswordInputRef}
                    onFocus={() => focusInput(confirmPasswordInputRef.current)}
                    onBlur={() => blurInput(confirmPasswordInputRef.current)}
                    placeholder="Konfirmasi Password"
                    placeholderTextColor="#7A8F7D"
                    secureTextEntry={!showConfirmPassword}
                    style={styles.passwordInput}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                  />
                  <Pressable
                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                    disabled={loading}
                    style={styles.eyeButton}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={showConfirmPassword ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"}
                  >
                    <SymbolView
                      name={showConfirmPassword
                        ? { ios: "eye.slash", android: "visibility_off", web: "visibility_off" }
                        : { ios: "eye", android: "visibility", web: "visibility" }}
                      size={22}
                      tintColor="#355A42"
                    />
                  </Pressable>
                </View>

                {confirmPassword.length > 0 && (
                  <Text
                    style={[
                      styles.matchText,
                      {
                        color:
                          password === confirmPassword
                            ? "#238B45"
                            : "#D93025",
                      },
                    ]}
                  >
                    {password === confirmPassword
                      ? "✓ Password cocok"
                      : "✕ Password belum cocok"}
                  </Text>
                )}

                <Pressable
                  style={[
                    styles.registerButton,
                    loading && styles.disabledButton,
                  ]}
                  onPress={handleRegister}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.registerText}>Register</Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={() => router.push("/login")}
                  disabled={loading}
                >
                  <Text style={styles.loginText}>
                    Sudah punya akun? Login
                  </Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF7E8",
  },

  safeArea: { flex: 1 },

  scrollContent: {
    flexGrow: 1,
  },

  background: {
    position: "absolute",
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "transparent",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingVertical: 35,
  },

  logoWrapper: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },

  logo: {
    width: 70,
    height: 70,
    resizeMode: "contain",
  },

  title: {
    fontSize: 34,
    fontWeight: "900",
    color: "#1E7A3B",
    textAlign: "center",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#355A42",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 25,
  },

  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 30,
    padding: 28,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 15,
    elevation: 8,
  },

  input: {
    width: "100%",
    height: 55,
    borderRadius: 18,
    backgroundColor: "#EEF7EF",
    borderWidth: 1,
    borderColor: "#C8DEC8",
    paddingHorizontal: 20,
    fontSize: 16,
    color: "#333",
    marginBottom: 14,
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 8,
  },

  passwordInput: {
    flex: 1,
    height: "100%",
    minWidth: 0,
    fontSize: 16,
    color: "#333",
  },

  eyeButton: {
    width: 40,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },

  passwordRules: {
    marginTop: -2,
    marginBottom: 20,
    paddingHorizontal: 6,
  },

  rulesTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#355A42",
    marginBottom: 12,
  },

  ruleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 9,
  },

  ruleIcon: {
    width: 22,
    fontSize: 19,
    fontWeight: "800",
    marginRight: 8,
  },

  ruleText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 21,
  },

  strengthText: {
    fontSize: 14,
    fontWeight: "800",
    marginTop: 7,
  },

  matchText: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: -5,
    marginBottom: 12,
    marginLeft: 5,
  },

  registerButton: {
    width: 230,
    height: 54,
    borderRadius: 28,
    backgroundColor: "#238B45",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 8,
  },

  disabledButton: {
    opacity: 0.7,
  },

  registerText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  loginText: {
    textAlign: "center",
    marginTop: 22,
    color: "#238B45",
    fontSize: 15,
    fontWeight: "700",
  },
});
