import { RootStackParamList } from '@/app/(tabs)';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authService } from '../services/authService';

type NavProp = StackNavigationProp<RootStackParamList>;

export default function LoginScreen() {
    const navigation = useNavigation<NavProp>();
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function normalizeEmailInput(value: string): string {
        const noSpaces = value.replace(/\s/g, '');
        if (!noSpaces) return '';
        return noSpaces.charAt(0).toLowerCase() + noSpaces.slice(1);
    }

    function validateFields(): boolean {
        if (!email || !password) {
            showAlert("Preencha todos os campos");
            return false;
        }

        if (!emailRegex.test(email)) {
            showAlert("Digite um e-mail válido");
            return false;
        }

        return true;
    }

    function showAlert(msg: string) {
        if (Platform.OS === "web") {
            alert(msg);
        } else {
            Alert.alert("Atenção", msg);
        }
    }

    async function login(): Promise<void> {
        if (!validateFields()) return;

        setLoading(true);
        try {
            await authService.login(email, password);
            showAlert("Login realizado com sucesso!");

            // limpar campos
            setEmail("");
            setPassword("");
            navigation.navigate('AppTabs');
        } catch (error: any) {
            showAlert(error.message || "E-mail ou senha inválidos");
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
                <View style={styles.login}>
                    <Text style={styles.titulo}>Entrar</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor="#999"
                        value={email}
                        onChangeText={(value) => setEmail(normalizeEmailInput(value))}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                    />

                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.inputWithIcon}
                            placeholder="Senha"
                            placeholderTextColor="#999"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                            autoCapitalize="none"
                            autoCorrect={false}
                            cursorColor="#111"
                            selectionColor="#7c3aed"
                            editable={!loading}
                        />
                        <TouchableOpacity
                            onPress={() => setShowPassword((prev) => !prev)}
                            disabled={loading}
                            style={styles.eyeButton}
                        >
                            <Ionicons
                                name={showPassword ? 'eye-off' : 'eye'}
                                size={20}
                                color="#64748b"
                            />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity 
                        style={[styles.button, loading && styles.buttonDisabled]} 
                        onPress={login}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#7c3aed" />
                        ) : (
                            <Text style={styles.buttonText}>Entrar</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.buttonVoltar}
                        onPress={() => navigation.navigate('Home')}
                        disabled={loading}
                    >
                        <Text style={styles.buttonVoltarText}>Voltar</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#7c3aed',
    },
    safeArea: {
        flex: 1,
        backgroundColor: '#7c3aed',
    },
    scrollContent: {
        flexGrow: 1,
    },
    login: {
        backgroundColor: '#7c3aed',
        paddingHorizontal: 20,
        paddingVertical: '50%',
        alignItems: 'center',
        minHeight: '100%',
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 30,
        marginTop: 20,
    },
    input: {
        width: '100%',
        padding: 12,
        backgroundColor: 'white',
        marginBottom: 12,
        borderRadius: 10,
        fontSize: 14,
        color: '#111',
    },
    inputWrapper: {
        width: '100%',
        backgroundColor: 'white',
        marginBottom: 12,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
        overflow: 'hidden',
    },
    inputWithIcon: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#111',
    },
    eyeButton: {
        paddingHorizontal: 10,
        paddingVertical: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    button: {
        padding: 15,
        backgroundColor: 'white',
        marginBottom: 12,
        borderRadius: 15,
        width: '100%',
        marginTop: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonVoltar: {
        padding: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 15,
        width: '100%',
        borderWidth: 2,
        borderColor: 'white',
    },
    buttonText: {
        fontWeight: '600',
        textAlign: 'center',
    },
    buttonVoltarText: {
        fontWeight: '600',
        textAlign: 'center',
        color: 'white',
    },
});