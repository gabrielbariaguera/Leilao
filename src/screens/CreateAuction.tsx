import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

type NavProp = StackNavigationProp<any>;

export default function CreateAuction() {
  const navigation = useNavigation<NavProp>();
  const [produto, setProduto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [lancesMinimos, setLancesMinimos] = useState('');
  const [dataExpiracao, setDataExpiracao] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);

  const removePhoto = (index: number) => {
    const novasFotos = fotos.filter((_, i) => i !== index);
    setFotos(novasFotos);
  };

  const pickImage = async () => {
    Alert.alert('Galeria', 'Selecione uma imagem da galeria');
  };

  const takePhoto = async () => {
    Alert.alert('Câmera', 'Tire uma foto com a câmera');
  };



  const handleCreateAuction = () => {
    if (!produto || !descricao || !lancesMinimos || !dataExpiracao || fotos.length === 0) {
      Alert.alert('Atenção', 'Preencha todos os campos e adicione pelo menos uma foto.');
      return;
    }

    // Aqui você salvará os dados no Firebase
    console.log({
      produto,
      descricao,
      lancesMinimos,
      dataExpiracao,
      fotos,
    });

    Alert.alert('Sucesso', 'Leilão criado com sucesso!', [
      {
        text: 'OK',
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Criar Leilão</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Produto *</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome do produto"
          value={produto}
          onChangeText={setProduto}
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Descrição *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descreva o produto em detalhes"
          value={descricao}
          onChangeText={setDescricao}
          multiline
          numberOfLines={4}
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Lance Mínimo (R$) *</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          value={lancesMinimos}
          onChangeText={setLancesMinimos}
          keyboardType="decimal-pad"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Data de Expiração *</Text>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/YYYY HH:MM"
          value={dataExpiracao}
          onChangeText={setDataExpiracao}
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Fotos *</Text>
        <View style={styles.fotosContainer}>
          {fotos.map((foto, index) => (
            <View key={index} style={styles.fotoItem}>
              <Image source={{ uri: foto }} style={styles.foto} />
              <TouchableOpacity
                style={styles.removeFotoButton}
                onPress={() => removePhoto(index)}
              >
                <Ionicons name="close" size={20} color="white" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.fotoBotoes}>
          <TouchableOpacity style={styles.fotoButton} onPress={takePhoto}>
            <Ionicons name="camera" size={24} color="white" />
            <Text style={styles.fotoButtonText}>Câmera</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.fotoButton} onPress={pickImage}>
            <Ionicons name="image" size={24} color="white" />
            <Text style={styles.fotoButtonText}>Galeria</Text>
          </TouchableOpacity>
        </View>

        {fotos.length > 0 && (
          <Text style={styles.fotoCount}>{fotos.length} foto(s) adicionada(s)</Text>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleCreateAuction}
      >
        <Text style={styles.submitButtonText}>Criar Leilão</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  textArea: {
    textAlignVertical: 'top',
    height: 100,
  },
  fotosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  fotoItem: {
    position: 'relative',
    marginTop: 8,
  },
  foto: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeFotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#e74c3c',
    borderRadius: 12,
    padding: 4,
  },
  fotoBotoes: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 12,
  },
  fotoButton: {
    flex: 1,
    backgroundColor: '#7c3aed',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  fotoButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  fotoCount: {
    fontSize: 12,
    color: '#7c3aed',
    fontWeight: '500',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#7c3aed',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
});
