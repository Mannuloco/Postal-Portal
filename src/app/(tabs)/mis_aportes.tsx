import { router } from 'expo-router';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { palette } from '@/theme';

const aportes = [
  { id: '1', nombre: 'Postal ejemplo 1', color: '#41c0f5' },
  { id: '2', nombre: 'Postal ejemplo 2', color: '#f7a4e6' },
  { id: '3', nombre: 'Postal ejemplo 3', color: '#ffc600' },
  { id: '4', nombre: 'Postal ejemplo 4', color: '#00ff7f' },
];

export default function MisAportes() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.contenido}>
        <View style={styles.encabezado}>
          <View>
            <Text style={styles.sobreTitulo}>TU COLECCIÓN</Text>
            <Text style={styles.titulo}>Mis aportes</Text>
          </View>
          <Pressable
            style={styles.botonAgregar}
            onPress={() => router.push('/subir_app')}
            accessibilityRole="button"
            accessibilityLabel="Agregar una postal"
          >
            <Text style={styles.textoAgregar}>+</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
        >
          {aportes.map((aporte) => (
            <Pressable
              key={aporte.id}
              style={styles.tarjeta}
              onPress={() =>
                router.push({
                  pathname: '/detalle_app',
                  params: {
                    id: aporte.id,
                    name: aporte.nombre,
                    color: aporte.color,
                  },
                })
              }
              accessibilityRole="button"
            >
              <View
                style={[styles.muestraColor, { backgroundColor: aporte.color }]}
              />
              <Text style={styles.nombrePostal}>{aporte.nombre}</Text>
              <Text style={styles.flecha}>›</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  contenido: {
    flex: 1,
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
  lista: {
    paddingBottom: 20,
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
  nombrePostal: {
    flex: 1,
    color: palette.text,
    fontSize: 16,
    fontWeight: '600',
  },
  flecha: {
    paddingHorizontal: 4,
    color: palette.primary,
    fontSize: 28,
  },
});
