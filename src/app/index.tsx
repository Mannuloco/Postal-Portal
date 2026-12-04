import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

export default function IniciarSesion() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [renovando, setRenovando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modo, setModo] = useState<'login' | 'register'>('login');


  async function entrar() {
    if (!correo.trim() || !contrasena || cargando) {
      return;
    }

    setCargando(true);
    setError(null);
    try {
      // TODO: conectar con el backend cuando esté listo
      await new Promise((resolve) => setTimeout(resolve, 800));
      router.replace('/(tabs)');
    } finally {
      setCargando(false);
    }
  }

  async function manejarRenovarSesion() {
    if (renovando || cargando) return;
    setRenovando(true);
    setError(null);
    try {
      // TODO: conectar con el backend cuando esté listo
      await new Promise((resolve) => setTimeout(resolve, 800));
    } finally {
      setRenovando(false);
    }
  }

  const puedeEnviar =
    correo.trim().length > 0 && contrasena.length > 0 && !cargando && !renovando;

  return (
    <View style={styles.pantalla}>
      <Pressable
        style={[
          styles.botonRenovar,
          (renovando || cargando) && styles.botonRenovarDeshabilitado,
        ]}
        onPress={manejarRenovarSesion}
        disabled={renovando || cargando}
        accessibilityRole="button"
      >
        {renovando ? (
          <ActivityIndicator size="small" color="#2563eb" />
        ) : (
          <Text style={styles.textoRenovar}>Renovar sesión</Text>
        )}
      </Pressable>

      <View style={styles.container}>
        <Image
          source={require('../../assets/images/Postal Portal.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.titulo}>
          {modo === 'login' ? 'INICIAR SESION' : 'REGISTRARSE'}
        </Text>
        <Text style={styles.subtitulo}>
          {modo === 'login'
            ? 'Ingresa con tu usuario y contraseña'
            : 'Crea una cuenta para continuar'}
        </Text>

        <TextInput
          style={styles.input}
          value={correo}
          onChangeText={setCorreo}
          placeholder="Usuario"
          placeholderTextColor="#6b7280"
          autoCapitalize="none"
          editable={!cargando && !renovando}
        />

        <TextInput
          style={styles.input}
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="Contraseña"
          placeholderTextColor="#6b7280"
          secureTextEntry
          autoCapitalize="none"
          editable={!cargando && !renovando}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[styles.boton, !puedeEnviar && styles.botonDeshabilitado]}
          onPress={entrar}
          disabled={!puedeEnviar}
        >
          {cargando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.botonTexto}>
              {modo === 'login' ? 'Entrar' : 'Registrarse'}
            </Text>
          )}
        </Pressable>

        <Pressable
          style={styles.cambiarModo}
          onPress={() => {
            setError(null);
            setModo(modo === 'login' ? 'register' : 'login');
          }}
          disabled={cargando || renovando}
        >
          <Text style={styles.cambiarModoTexto}>
            {modo === 'login'
              ? '¿No tienes cuenta? Regístrate aquí'
              : '¿Ya tienes cuenta? Inicia sesión'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: '#230e2f',
  },
  botonRenovar: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3457ac',
    backgroundColor: '#230e2f',
    minWidth: 110,
    alignItems: 'center',
  },
  botonRenovarDeshabilitado: {
    opacity: 0.6,
  },
  textoRenovar: {
    color: '#3457ac',
    fontSize: 13,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#230e2f',
    padding: 24,
  },
  logo: {
    width: 120,
    height: 90,
    marginBottom: 16,
  },
  titulo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#3457ac',
  },
  subtitulo: {
    marginTop: 8,
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  error: {
    marginTop: 16,
    color: '#dc2626',
    textAlign: 'center',
  },
  input: {
    marginTop: 16,
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: '#426497',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#fff',
  },
  boton: {
    marginTop: 16,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#3457ac',
  },
  botonDeshabilitado: {
    backgroundColor: '#42558599',
     color: '#6b7280',
  },
  botonTexto: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cambiarModo: {
    marginTop: 20,
  },
  cambiarModoTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3457ac',
  },
});
