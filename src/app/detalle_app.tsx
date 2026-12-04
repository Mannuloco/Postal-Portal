import { palette } from '@/theme';
import { useLocalSearchParams } from 'expo-router';
import {
    Alert,
    Image,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function DetalleApp() {
    const autor = "autor ejemplo";
    const descripcion= "Esta postal fue compartida por un miembro de la comunidad. Aquí encontrarás los detalles y la información de la aplicación.";
    const titulo = "Nueva postal";
  const { name, color } = useLocalSearchParams<{
    name?: string;
    color?: string;
  }>();
  const nombre = typeof name === 'string' ? name : 'Postal de la comunidad';
  const colorPreview =
    typeof color === 'string' && /^#[\da-f]{6}$/i.test(color)
      ? color
      : palette.primary;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.marcoImagen,
            { backgroundColor: colorPreview },
          ]}
        >
          <Image
            source={require('../../assets/images/no encontrada.png')}
            style={styles.imagen}
            resizeMode="contain"
            accessible
            accessibilityLabel={`Imagen de ${nombre}`}
          />
        </View>

        <View style={styles.encabezado}>
          <Text style={styles.sobreTitulo}>POSTAL DESTACADA</Text>
          <Text style={styles.titulo}>{titulo}</Text>
          <Text style={styles.autor}>{autor}</Text>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.tituloSeccion}>Descripción</Text>
          <Text style={styles.descripcion}>
            {descripcion}
          </Text>
        </View>

        <Pressable
          style={styles.botonPrincipal}
          onPress={() =>
            Alert.alert(
              'Descarga no disponible',
              'La descarga todavía no está conectada.',
            )
          }
          accessibilityRole="button"
        >
          <Text style={styles.textoBoton}>Descargar postal</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcoImagen: {
    width: '100%',
    maxWidth: 480,
    height: 300,
    maxHeight: 320,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderRadius: 22,
    overflow: 'hidden',
  },
  imagen: {
    width: '100%',
    height: '100%',
    maxWidth: 480,
    maxHeight: 320,
  },
  previewLabel: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    overflow: 'hidden',
    borderRadius: 20,
    backgroundColor: 'rgba(26, 13, 46, 0.72)',
    color: palette.text,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  encabezado: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    marginBottom: 20,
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
    textAlign: 'center',
  },
  autor: {
    marginTop: 8,
    color: palette.muted,
    fontSize: 14,
    textAlign: 'center',
  },
  tarjeta: {
    width: '100%',
    maxWidth: 480,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    backgroundColor: palette.surface,
  },
  tituloSeccion: {
    marginBottom: 8,
    color: palette.text,
    fontSize: 16,
    fontWeight: '700',
  },
  descripcion: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
  },
  botonPrincipal: {
    width: '100%',
    maxWidth: 480,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: palette.primary,
  },
  textoBoton: {
    color: palette.background,
    fontSize: 16,
    fontWeight: '700',
  },
});
