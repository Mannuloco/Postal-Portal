import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { palette } from '@/theme';

const postales = [
  { id: '1', nombre: 'Postal ejemplo 1', color: '#41c0f5' },
  { id: '2', nombre: 'Postal ejemplo 2', color: '#f7a4e6' },
  { id: '3', nombre: 'Postal ejemplo 3', color: '#ffc600' },
  { id: '4', nombre: 'Postal ejemplo 4', color: '#00ff7f' },
];

export default function Inicio() {
  const [busqueda, setBusqueda] = useState('');
  const resultados = useMemo(
    () =>
      postales.filter((postal) =>
        postal.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()),
      ),
    [busqueda],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.encabezado}>
          <View>
            <Text style={styles.sobreTitulo}>POSTAL PORTAL</Text>
            <Text style={styles.titulo}>Explorar</Text>
          </View>
          <Pressable
            style={styles.botonAgregar}
            onPress={() => router.push('/subir_app')}
            accessibilityRole="button"
            accessibilityLabel="Subir una aplicación"
          >
            <Text style={styles.textoAgregar}>+</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.busqueda}
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar postales"
          placeholderTextColor={palette.muted}
          returnKeyType="search"
        />

        <Text style={styles.subtitulo}>Postales populares</Text>

        {resultados.map((postal) => (
          <Pressable
            key={postal.id}
            style={styles.tarjeta}
            onPress={() =>
              router.push({
                pathname: '/detalle_app',
                params: { id: postal.id, name: postal.nombre, color: postal.color },
              })
            }
            accessibilityRole="button"
          >
            <View style={[styles.muestraColor, { backgroundColor: postal.color }]} />
            <View style={styles.detalleTarjeta}>
              <Text style={styles.nombrePostal}>{postal.nombre}</Text>
              <Text style={styles.metaPostal}>Postal de la comunidad</Text>
            </View>
            <Text style={styles.flecha}>›</Text>
          </Pressable>
        ))}

        {resultados.length === 0 ? (
          <Text style={styles.sinResultados}>No se encontraron postales.</Text>
        ) : null}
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
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  sobreTitulo: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  titulo: {
    marginTop: 4,
    color: palette.text,
    fontSize: 28,
    fontWeight: '700',
  },
  botonAgregar: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.border,
  },
  textoAgregar: {
    color: palette.primary,
    fontSize: 30,
    lineHeight: 34,
  },
  busqueda: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    color: palette.text,
    fontSize: 16,
  },
  subtitulo: {
    marginTop: 28,
    marginBottom: 14,
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 82,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    backgroundColor: palette.surface,
  },
  muestraColor: {
    width: 54,
    height: 54,
    marginRight: 14,
    borderRadius: 12,
  },
  detalleTarjeta: {
    flex: 1,
  },
  nombrePostal: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '600',
  },
  metaPostal: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 13,
  },
  flecha: {
    paddingHorizontal: 4,
    color: palette.primary,
    fontSize: 28,
  },
  sinResultados: {
    paddingVertical: 24,
    color: palette.muted,
    textAlign: 'center',
  },
});
