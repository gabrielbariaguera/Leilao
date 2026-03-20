import { RootStackParamList } from '@/app/(tabs)';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert, Platform } from 'react-native';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, database } from "../services/connectionFirebase";

type NavProp = StackNavigationProp<RootStackParamList>;

export default function SignUpScreen() {
  const navigation = useNavigation<NavProp>();
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [cellphone, setCellphone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [msg, setMensagem] = useState<string>('');

  //Método para registrar o usuário no Firebase RealTimeDatabase e Authentication
  async function register(): Promise<void> {
    try {
      //primeiro irá no Authentication do Firebase e gravar e-mail e password
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      //verifica que o usuário foi criado no Authentication
      const user = userCredential.user;

      if (user) {
        await set(ref(database, "users" + user.uid), {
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
    <ScrollView style={styles.container}>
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
          onChangeText={setCellphone}
          keyboardType="phone-pad"
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'purple',
  },
  signup: {
    backgroundColor: 'purple',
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
