import { RootStackParamList } from '@/app/(tabs)';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type NavProp = StackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();  
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.home}>
        <Image style={styles.logo}
          source={require("../../assets/images/leilao.png")}
        />
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={{fontWeight: '600', textAlign: 'center'}}>
            Entrar
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('SignUp')}
        >
          <Text style={{fontWeight: '600', textAlign: 'center'}}>
            Criar uma conta
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    fontSize: 100
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#7c3aed',
  },
  home: {
    backgroundColor: "#7c3aed",
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    display: "flex",
    alignItems: "center",
  },
  button: {
    color: "black",
    padding: 15,
    backgroundColor: "white",
    marginBottom: 18,
    borderRadius: 15,
    width: 350,
  }
});
