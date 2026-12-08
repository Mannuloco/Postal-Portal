import { router } from 'expo-router';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { palette } from '@/theme';

export default function Cuenta() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.contenido}>
        <Text style={styles.sobreTitulo}>POSTAL PORTAL</Text>
        <Text style={styles.titulo}>Cuenta</Text>

        <View style={styles.tarjetaPerfil}>
          <View style={styles.avatar}>
            <Text style={styles.inicial}>U</Text>
          </View>
          <Text style={styles.nombre}>Usuario ejemplo</Text>
          <Text style={styles.correo}>fulano@ejemplo.com</Text>
        </View>

<<<<<<< HEAD
<<<<<<< HEAD
        <Pressable
          style={styles.botonAgente}
          onPress={() => router.push('/coderabbit_app')}
          accessibilityRole="button"
        >
          <Text style={styles.textoBotonAgente}>Agente de código (administradores)</Text>
        </Pressable>

=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
        <View style={styles.espaciador} />

        <Pressable
          style={styles.botonCerrarSesion}
          onPress={() => router.replace('/')}
          accessibilityRole="button"
        >
          <Text style={styles.textoBoton}>Cerrar sesión</Text>
        </Pressable>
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
  sobreTitulo: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  titulo: {
    marginTop: 4,
    marginBottom: 24,
    color: palette.text,
    fontSize: 28,
    fontWeight: '700',
  },
  tarjetaPerfil: {
    alignItems: 'center',
    padding: 24,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 20,
    backgroundColor: palette.surface,
  },
  avatar: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderRadius: 44,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.primary,
  },
  inicial: {
    color: palette.primary,
    fontSize: 34,
    fontWeight: '700',
  },
  nombre: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '700',
  },
  correo: {
    marginTop: 6,
    color: palette.muted,
    fontSize: 14,
  },
  espaciador: {
    flex: 1,
  },
<<<<<<< HEAD
<<<<<<< HEAD
  botonAgente: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    borderRadius: 14,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.border,
  },
  textoBotonAgente: {
    color: palette.primary,
    fontSize: 14,
    fontWeight: '700',
  },
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
  botonCerrarSesion: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
  },
  textoBoton: {
    color: palette.text,
    fontSize: 15,
    fontWeight: '600',
  },
});
