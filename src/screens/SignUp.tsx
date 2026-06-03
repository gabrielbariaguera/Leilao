import { RootStackParamList } from '@/app/(tabs)';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authService } from '../services/authService';

type NavProp = StackNavigationProp<RootStackParamList>;

export default function SignUpScreen() {
  const navigation = useNavigation<NavProp>();
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [cellphone, setCellphone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

  function formatCellphone(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (!digits) return '';

    let formatted = digits.replace(/^(\d{2})(\d)/, '($1) $2');

    if (digits.length <= 10) {
      formatted = formatted.replace(/(\d{4})(\d{1,4})$/, '$1-$2');
    } else {
      formatted = formatted.replace(/(\d{5})(\d{1,4})$/, '$1-$2');
    }

    return formatted;
  }

  function handleCellphoneChange(value: string): void {
    setCellphone(formatCellphone(value));
  }

  function normalizeEmailInput(value: string): string {
    const noSpaces = value.replace(/\s/g, '');
    if (!noSpaces) return '';
    return noSpaces.charAt(0).toLowerCase() + noSpaces.slice(1);
  }

  function validatePassword(value: string): boolean {
    return passwordRegex.test(value);
  }

  function showAlert(title: string, msg: string) {
    if (Platform.OS === "web") {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  }

  async function register(): Promise<void> {
    try {
      if (!name || !email || !password) {
        showAlert("Erro", "Preencha todos os campos obrigatórios");
        return;
      }

      if (!validatePassword(password)) {
        const passwordMessage =
          'A senha deve ter no mínimo 8 caracteres, com letra maiúscula, minúscula, número e caractere especial.';
        showAlert('Senha fraca', passwordMessage);
        return;
      }

      setLoading(true);

      await authService.signup(email, password, name, cellphone);

      showAlert("Sucesso", "Usuário cadastrado com sucesso!");
      
      // Limpar campos
      setName("");
      setCellphone("");
      setEmail("");
      setPassword("");
      
      navigation.navigate('AppTabs');
    } catch (error: any) {
      showAlert("Erro", error.message || "Erro ao cadastrar usuário");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.signup}>
          <Text style={styles.titulo}>Criar Conta</Text>

          <TextInput
            style={styles.input}
            placeholder="Nome"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
            editable={!loading}
          />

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

          <TextInput
            style={styles.input}
            placeholder="Celular"
            placeholderTextColor="#999"
            value={cellphone}
            onChangeText={handleCellphoneChange}
            keyboardType="phone-pad"
            maxLength={15}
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

          <Text style={styles.passwordHint}>
            Use no mínimo 8 caracteres, com maiúscula, minúscula, número e símbolo.
          </Text>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={register}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#7c3aed" />
            ) : (
              <Text style={styles.buttonText}>Cadastrar</Text>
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
  signup: {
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
  passwordHint: {
    width: '100%',
    color: 'white',
    fontSize: 12,
    marginTop: -4,
    marginBottom: 12,
    opacity: 0.9,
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
