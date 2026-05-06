import { RootStackParamList } from '@/app/(tabs)';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, database } from "../services/connectionFirebase";

type NavProp = StackNavigationProp<RootStackParamList>;

export default function SignUpScreen() {
  const navigation = useNavigation<NavProp>();
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [cellphone, setCellphone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [msg, setMensagem] = useState<string>('');
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
  const currentYear = new Date().getFullYear();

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

  function validatePassword(value: string): boolean {
    return passwordRegex.test(value);
  }

  function formatExpirationDate(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 8);

    if (!digits) return '';

    const dayDigits = digits.slice(0, 2);
    const monthDigits = digits.slice(2, 4);
    const yearDigits = digits.slice(4, 8);

    const day = dayDigits.length === 2
      ? String(Math.min(Math.max(Number(dayDigits), 1), 31)).padStart(2, '0')
      : dayDigits;

    const month = monthDigits.length === 2
      ? String(Math.min(Math.max(Number(monthDigits), 1), 12)).padStart(2, '0')
      : monthDigits;

    const year = yearDigits.length === 4
      ? String(Math.min(Number(yearDigits), currentYear))
      : yearDigits;

    if (digits.length <= 2) {
      return day;
    }

    if (digits.length <= 4) {
      return `${day}/${month}`;
    }

    return `${day}/${month}/${year}`;
  }

  //Método para registrar o usuário no Firebase RealTimeDatabase e Authentication
  async function register(): Promise<void> {
    try {
      if (!validatePassword(password)) {
        const passwordMessage =
          'A senha deve ter no mínimo 8 caracteres, com letra maiúscula, minúscula, número e caractere especial.';

        if (Platform.OS === 'web') {
          alert(passwordMessage);
        } else {
          Alert.alert('Senha fraca', passwordMessage);
        }

        setMensagem('Senha fraca');
        return;
      }

      //primeiro irá no Authentication do Firebase e gravar e-mail e password
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      //verifica que o usuário foi criado no Authentication
      const user = userCredential.user;

      if (user) {
        await set(ref(database, "users/" + user.uid), {
          uid: user.uid,
          name,
          cellphone,
          email,
          createdAt: new Date().toISOString(),
        });
      }

      // Mensagem para web + mobile
      if (Platform.OS === "web") {
        alert("Usuário cadastrado com sucesso!");
      } else {
        Alert.alert("Sucesso", "Usuário cadastrado com sucesso!");
      }

      setMensagem("Usuário cadastrado com sucesso!");
      navigation.navigate('Home');

      // Limpar campos (opcional)
      setName("");
      setCellphone("");
      setEmail("");
      setPassword("");
    } catch (error: any) {
      if (Platform.OS === "web") {
        alert(error.message);
      } else {
        Alert.alert("Erro", error.message);
      }

      setMensagem("Erro ao cadastrar usuário");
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
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="Celular"
          placeholderTextColor="#999"
          value={cellphone}
          onChangeText={handleCellphoneChange}
          keyboardType="phone-pad"
          maxLength={15}
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.passwordHint}>
          Use no mínimo 8 caracteres, com maiúscula, minúscula, número e símbolo.
        </Text>

        <TouchableOpacity style={styles.button} onPress={register}>
          <Text style={{ fontWeight: '600', textAlign: 'center' }}>
            Cadastrar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.buttonVoltar}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={{ fontWeight: '600', textAlign: 'center', color: 'white' }}>
            Voltar
          </Text>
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
  },
  buttonVoltar: {
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 15,
    width: '100%',
    borderWidth: 2,
    borderColor: 'white',
  },
});
