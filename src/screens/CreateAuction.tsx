import { RootStackParamList } from '@/app/(tabs)';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Product } from '../models/Product';
import { authService } from '../services/authService';
import { productService } from '../services/products_service';

type NavProp = StackNavigationProp<any>;
type CreateAuctionRouteProp = RouteProp<RootStackParamList, 'CreateAuction'>;

export default function CreateAuction() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<CreateAuctionRouteProp>();
  const editingProduct = route.params?.product;
  const currentYear = new Date().getFullYear();
  const [produto, setProduto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [lancesMinimos, setLancesMinimos] = useState('');
  const [dataExpiracao, setDataExpiracao] = useState('');
  const [horaExpiracao, setHoraExpiracao] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [imageLink, setImageLink] = useState('');

  const formatValueWithThousands = (value: string) => {
    const digits = value.replace(/\D/g, '');

    if (!digits) {
      return '';
    }

    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const formatExpirationDate = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);

    if (!digits) {
      return '';
    }

    const dayDigits = digits.slice(0, 2);
    const monthDigits = digits.slice(2, 4);
    const yearDigits = digits.slice(4, 8);

    const day = dayDigits.length === 2
      ? String(Math.min(Math.max(Number(dayDigits), 1), 31)).padStart(2, '0')
      : dayDigits;

    const month = monthDigits.length === 2
      ? String(Math.min(Math.max(Number(monthDigits), 1), 12)).padStart(2, '0')
      : monthDigits;

    const year = yearDigits;

    if (digits.length <= 2) {
      return day;
    }

    if (digits.length <= 4) {
      return `${day}/${month}`;
    }

    return `${day}/${month}/${year}`;
  };

  const parseStoredExpirationDate = (value: string) => {
    const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);

    if (isoMatch) {
      const day = isoMatch[3];
      const month = isoMatch[2];
      const year = isoMatch[1];

      return `${day}/${month}/${year}`;
    }

    return formatExpirationDate(value);
  };

  const parseStoredExpirationTime = (value: string) => {
    const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);

    if (isoMatch && isoMatch[4] && isoMatch[5]) {
      return `${isoMatch[4]}:${isoMatch[5]}`;
    }

    return '';
  };

  const validateExpirationDate = (value: string) => {
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (!match) {
      return false;
    }

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (day < 1 || day > 31 || month < 1 || month > 12) {
      return false;
    }

    const parsedDate = new Date(year, month - 1, day);

    const isValidCalendarDate = (
      parsedDate.getFullYear() === year &&
      parsedDate.getMonth() === month - 1 &&
      parsedDate.getDate() === day
    );

    return isValidCalendarDate && parsedDate >= today;
  };

  const formatTime = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (!digits) return '';
    const hh = digits.slice(0, 2);
    const mm = digits.slice(2, 4);
    if (digits.length <= 2) return hh;
    return `${hh}:${mm}`;
  };

  const validateTime = (value: string) => {
    const match = value.match(/^(\d{2}):(\d{2})$/);
    if (!match) return false;
    const hh = Number(match[1]);
    const mm = Number(match[2]);
    return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59;
  };

  useEffect(() => {
    if (!editingProduct) return;

    const loadEditingProduct = async () => {
      try {
        const user = await authService.getMe();
        if (editingProduct.ownerId && user?.id && String(user.id) !== String(editingProduct.ownerId)) {
          Alert.alert('Acesso negado', 'Você não pode editar este leilão.', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
          return;
        }
      } catch {
        Alert.alert('Acesso negado', 'Você não pode editar este leilão.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
        return;
      }
      setProduto(editingProduct.title);
      setDescricao(editingProduct.description);
      setLancesMinimos(formatValueWithThousands(String(editingProduct.minimalValue)));
      setDataExpiracao(parseStoredExpirationDate(editingProduct.expireDate));
      setHoraExpiracao(parseStoredExpirationTime(editingProduct.expireDate));
      setFotos((editingProduct.photos ?? []).slice(0, 1));
    };
    loadEditingProduct();
  }, [editingProduct]);

  const removePhoto = (index: number) => {
    const novasFotos = fotos.filter((_, i) => i !== index);
    setFotos(novasFotos);
  };

  const addImageLink = () => {
    const trimmedLink = imageLink.trim();

    if (!trimmedLink) {
      Alert.alert('Atenção', 'Informe o link da imagem.');
      return;
    }

    if (!/^https?:\/\//i.test(trimmedLink)) {
      Alert.alert('Atenção', 'Informe um link válido começando com http:// ou https://');
      return;
    }

    if (fotos.length >= 1) {
      Alert.alert('Atenção', 'Cada leilão pode ter apenas uma imagem. Remova a atual para adicionar outra.');
      return;
    }

    setFotos([trimmedLink]);
    setImageLink('');
  };

  const handleValueChange = (value: string) => {
    setLancesMinimos(formatValueWithThousands(value));
  };

  const handleExpirationDateChange = (value: string) => {
    const formattedValue = formatExpirationDate(value);

    if (formattedValue.length === 10 && !validateExpirationDate(formattedValue)) {
      Alert.alert(
        'Data inválida',
        `A data de expiração precisa ser uma data válida, não pode estar no passado e o ano não pode ser maior que ${currentYear}.`
      );
      return;
    }

    setDataExpiracao(formattedValue);
  };

  const handleExpirationTimeChange = (value: string) => {
    const formatted = formatTime(value);
    if (formatted.length === 5 && !validateTime(formatted)) {
      Alert.alert('Hora inválida', 'Informe um horário válido no formato HH:MM.');
      return;
    }
    setHoraExpiracao(formatted);
  };



  const resetForm = () => {
    setProduto('');
    setDescricao('');
    setLancesMinimos('');
    setDataExpiracao('');
    setFotos([]);
  };

  const handleSaveAuction = async () => {
    if (!produto || !descricao || !lancesMinimos || !dataExpiracao) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }

    if (!validateExpirationDate(dataExpiracao)) {
      Alert.alert(
        'Data inválida',
        `A data de expiração deve ser válida, não pode estar no passado e o ano não pode ser maior que ${currentYear}.`
      );
      return;
    }

    // Combine date and time as local timestamp string to avoid timezone drift.
    const [day, month, year] = dataExpiracao.split('/').map((s) => Number(s));
    let expirationDateTime = '';
    if (validateExpirationDate(dataExpiracao)) {
      const [hh, mm] = (horaExpiracao || '23:59').split(':').map((s) => Number(s));
      // Build a Date object in local timezone and then format it to local timestamp string
      const dateObj = new Date(year, month - 1, day, hh, mm, 0, 0);
      const yyyy = dateObj.getFullYear();
      const mmP = String(dateObj.getMonth() + 1).padStart(2, '0');
      const ddP = String(dateObj.getDate()).padStart(2, '0');
      const hhP = String(dateObj.getHours()).padStart(2, '0');
      const miP = String(dateObj.getMinutes()).padStart(2, '0');
      expirationDateTime = `${yyyy}-${mmP}-${ddP} ${hhP}:${miP}:00`;
    }

    const payload: Product = {
      title: produto,
      description: descricao,
      minimalValue: Number(lancesMinimos.replace(/\./g, '')),
      expireDate: expirationDateTime || dataExpiracao,
      photos: fotos.slice(0, 1),
    };

    try {
      if (editingProduct?.id) {
        await productService.update(editingProduct.id, payload);
        Alert.alert('Sucesso', 'Leilão atualizado com sucesso!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
        return;
      }

      await productService.create(payload);
      Alert.alert('Sucesso', 'Leilão criado com sucesso!', [
        {
          text: 'OK',
          onPress: () => {
            resetForm();
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar o leilão.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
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
          placeholder="1.000.000"
          value={lancesMinimos}
          onChangeText={handleValueChange}
          keyboardType="number-pad"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Data de Expiração *</Text>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/AAAA"
          value={dataExpiracao}
          onChangeText={handleExpirationDateChange}
          keyboardType="number-pad"
          maxLength={10}
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Hora de Término (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="HH:MM (p.ex. 15:30)"
          value={horaExpiracao}
          onChangeText={handleExpirationTimeChange}
          keyboardType="number-pad"
          maxLength={5}
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Imagem</Text>
        <TextInput
          style={styles.input}
          placeholder="Cole o link da imagem"
          value={imageLink}
          onChangeText={setImageLink}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor="#999"
        />

        <TouchableOpacity
          style={[styles.imageLinkButton, fotos.length >= 1 && styles.imageLinkButtonDisabled]}
          onPress={addImageLink}
          disabled={fotos.length >= 1}
        >
          <Ionicons name="link-outline" size={18} color="white" />
          <Text style={styles.imageLinkButtonText}>
            {fotos.length >= 1 ? 'Uma imagem por leilão' : 'Adicionar imagem por link'}
          </Text>
        </TouchableOpacity>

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

        <Text style={styles.fotoCount}>
          {fotos.length > 0 ? '1 imagem adicionada' : 'Nenhuma imagem adicionada ainda'}
        </Text>
        </ScrollView>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSaveAuction}
        >
          <Text style={styles.submitButtonText}>
            {editingProduct ? 'Salvar Edição' : 'Criar Leilão'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  safeArea: {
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
  imageLinkButton: {
    backgroundColor: '#7c3aed',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 12,
  },
  imageLinkButtonDisabled: {
    backgroundColor: '#a78bfa',
  },
  imageLinkButtonText: {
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
