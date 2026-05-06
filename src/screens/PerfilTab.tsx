import { RootStackParamList } from '@/app/(tabs)';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { get, ref, update } from "firebase/database";
import React, { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, database } from "../services/connectionFirebase";

type NavProp = StackNavigationProp<RootStackParamList>;

export default function PerfilTab() {
  const navigation = useNavigation<NavProp>();
  const user = auth.currentUser;
  const [name, setName] = useState("");
  const [cellphone, setCellPhone] = useState("");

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
    setCellPhone(formatCellphone(value));
  }

  const showAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
      if (onOk) onOk();
    } else {
      Alert.alert(title, message, [
        {
          text: "OK",
          onPress: onOk,
        },
      ]);
    }
  };

  useEffect(() => {
    const loadUserData = async () => {
      try {
        if (user) {
          const userRef = ref(database, `users/${user.uid}`);
          const snapshot = await get(userRef);

          if (snapshot.exists()) {
            const data = snapshot.val();
            setName(data.name || "");
            setCellPhone(data.cellphone || "");
          }
        }
      } catch (error) {
        console.log(error);
      }
    };
    loadUserData();
  }, []);

  const handleUpdate = async () => {
    if (!name || !cellphone) {
      showAlert("Atenção", "Preencha todos os campos!");
      return;
    }

    try {
      if (user) {
        await update(ref(database, `users/${user.uid}`), {
          name,
          cellphone,
          updatedAt: new Date().toISOString(),
        });

        showAlert("Sucesso", "Perfil atualizado com sucesso!", () => {
          navigation.navigate('AppTabs')
        });
      }
    } catch (error: any) {
      showAlert("Erro", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <Text style={styles.title}>Perfil</Text>
        <TextInput
          style={styles.data}
          value={name}
          onChangeText={setName}
          placeholder="Nome"
        />
        <TextInput
          style={styles.data}
          value={cellphone}
          onChangeText={handleCellphoneChange}
          placeholder="Celular"
          keyboardType="phone-pad"
          maxLength={15}
        />
        <TouchableOpacity
          style={styles.buttonLogout}
          onPress={handleUpdate}>
          <Text style={styles.buttonLogoutText}>Salvar edição</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonLogout}
          onPress={() => navigation.navigate('Home')}>
          <Text style={styles.buttonLogoutText}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#7c3aed',
    marginBottom: 10,
  },
  data: {
    width: '100%',
    padding: 12,
    backgroundColor: '#a5a5a5',
    marginBottom: 12,
    borderRadius: 10,
    fontSize: 14,
  },
  buttonLogout: {
    width: '100%',
    padding: 12,
    backgroundColor: '#7c3aed',
    marginBottom: 12,
    borderRadius: 10,
    fontSize: 14,
  },
  buttonLogoutText: {
    fontWeight: '600',
    textAlign: 'center',
    color: 'white',
  },
});
