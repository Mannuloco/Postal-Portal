import { palette } from '@/theme';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function SubirPostal() {
  const [nombre, setNombre] = useState('Atardecer en la montaña');
  const [categoria, setCategoria] = useState('EmpresaRandom');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sobreTitulo}>COMPARTE CON LA COMUNIDAD</Text>
        <Text style={styles.titulo}>Subir postal</Text>
        <Text style={styles.descripcion}>
          Agrega la información y una imagen para tu postal.
        </Text>

        <View style={styles.formulario}>
          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre de la postal"
            placeholderTextColor={palette.muted}
          />

          <Text style={styles.label}>Categoría</Text>
          <TextInput
            style={styles.input}
            value={categoria}
            onChangeText={setCategoria}
            placeholder="Categoría"
            placeholderTextColor={palette.muted}
          />

          <Text style={styles.label}>Imagen</Text>
          <Pressable
            style={styles.selectorImagen}
            onPress={() =>
              Alert.alert(
                'Selector de imagen',
                'La selección de imágenes todavía no está conectada.',
              )
            }
            accessibilityRole="button"
          >
            <Text style={styles.iconoImagen}>+</Text>
            <Text style={styles.textoSelector}>Seleccionar imagen</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.botonPrincipal}
          onPress={() =>
            Alert.alert(
              'Publicación pendiente',
              'La subida todavía no está conectada al servicio de publicación.',
            )
          }
          accessibilityRole="button"
        >
          <Text style={styles.textoBotonPrincipal}>Publicar postal</Text>
        </Pressable>

        <Pressable
          style={styles.botonSecundario}
          onPress={() => router.back()}
          accessibilityRole="button"
        >
          <Text style={styles.textoBotonSecundario}>Cancelar</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  contenido: {
    flexGrow: 1,
    padding: 20,
  },
  sobreTitulo: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  titulo: {
    marginTop: 6,
    color: palette.text,
    fontSize: 26,
    fontWeight: '700',
  },
  descripcion: {
    marginTop: 8,
    marginBottom: 24,
    color: palette.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  formulario: {
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    backgroundColor: palette.surface,
  },
  label: {
    marginBottom: 8,
    color: palette.text,
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    backgroundColor: palette.background,
    color: palette.text,
    fontSize: 15,
  },
  selectorImagen: {
    minHeight: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
    borderStyle: 'dashed',
    borderRadius: 14,
    backgroundColor: palette.background,
  },
  iconoImagen: {
    color: palette.primary,
    fontSize: 28,
    lineHeight: 32,
  },
  textoSelector: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 14,
  },
  botonPrincipal: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: palette.primary,
  },
  textoBotonPrincipal: {
    color: palette.background,
    fontSize: 16,
    fontWeight: '700',
  },
  botonSecundario: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    borderRadius: 14,
  },
  textoBotonSecundario: {
    color: palette.muted,
    fontSize: 15,
    fontWeight: '600',
  },
});
