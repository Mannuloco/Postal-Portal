import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { API_BASE_URL } from '@/api/config';
const ACCESS_TOKEN_KEY = 'postal-portal.access-token';
const REFRESH_TOKEN_KEY = 'postal-portal.refresh-token';

<<<<<<< HEAD
<<<<<<< HEAD
// Mock token for development bypass
const MOCK_ACCESS_TOKEN = 'mock-dev-token-' + Date.now();
const MOCK_REFRESH_TOKEN = 'mock-dev-refresh-' + Date.now();

=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
type AuthResponse = {
  token: string;
  refreshToken: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function postAuth(
  endpoint: 'login' | 'register' | 'refresh',
  body: Record<string, string>,
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const responseText = await response.text();
  let payload: unknown;

  try {
    payload = JSON.parse(responseText);
  } catch {
    if (!response.ok) {
      throw new Error(responseText || `La solicitud falló (${response.status}).`);
    }
    throw new Error('La API devolvió una respuesta inválida.');
  }

  if (!response.ok) {
    const message =
      typeof payload === 'string'
        ? payload
        : isRecord(payload)
          ? [payload.message, payload.detail, payload.title].find(
              (value): value is string => typeof value === 'string',
            )
          : undefined;
    throw new Error(message || `La solicitud falló (${response.status}).`);
  }

  if (
    !isRecord(payload) ||
    typeof payload.token !== 'string' ||
    !payload.token.trim() ||
    typeof payload.refreshToken !== 'string' ||
    !payload.refreshToken.trim()
  ) {
    throw new Error('La API no devolvió los tokens de sesión esperados.');
  }

  return { token: payload.token, refreshToken: payload.refreshToken };
}

async function guardarTokens(session: AuthResponse) {
  if (Platform.OS === 'web') {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, session.token);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
    return;
  }

  const SecureStore = await import('expo-secure-store');
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, session.token),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refreshToken),
  ]);
}

async function leerRefreshToken() {
  if (Platform.OS === 'web') {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  }
  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

<<<<<<< HEAD
<<<<<<< HEAD
async function entrarComoInvitado() {
  if (Platform.OS === 'web') {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, MOCK_ACCESS_TOKEN);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, MOCK_REFRESH_TOKEN);
  } else {
    const SecureStore = await import('expo-secure-store');
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, MOCK_ACCESS_TOKEN),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, MOCK_REFRESH_TOKEN),
    ]);
  }
  router.replace('/(tabs)');
}

=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
export default function IniciarSesion() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [renovando, setRenovando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modo, setModo] = useState<'login' | 'register'>('login');


  async function entrar() {
    if (
      !correo.trim() ||
      !contrasena ||
      (modo === 'register' && !nombre.trim()) ||
      cargando
    ) {
      return;
    }

    setCargando(true);
    setError(null);
    try {
      const session =
        modo === 'login'
          ? await postAuth('login', {
              correo: correo.trim(),
              contrasena,
            })
          : await postAuth('register', {
              nombre: nombre.trim(),
              correo: correo.trim(),
              contrasena,
            });
      await guardarTokens(session);
      router.replace('/(tabs)');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No fue posible iniciar sesión. Inténtalo de nuevo.',
      );
    } finally {
      setCargando(false);
    }
  }

  async function manejarRenovarSesion() {
    if (renovando || cargando) return;
    setRenovando(true);
    setError(null);
    try {
      const refreshToken = await leerRefreshToken();
      if (!refreshToken) {
        throw new Error('No hay una sesión guardada para renovar.');
      }

      const session = await postAuth('refresh', { refreshToken });
      await guardarTokens(session);
      router.replace('/(tabs)');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No fue posible renovar la sesión. Inténtalo de nuevo.',
      );
    } finally {
      setRenovando(false);
    }
  }

  const puedeEnviar =
    correo.trim().length > 0 &&
    contrasena.length > 0 &&
    (modo === 'login' || nombre.trim().length > 0) &&
    !cargando &&
    !renovando;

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

        {modo === 'register' ? (
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre"
            placeholderTextColor="#6b7280"
            autoCapitalize="words"
            editable={!cargando && !renovando}
            returnKeyType="next"
            accessibilityLabel="Nombre"
          />
        ) : null}

        <TextInput
          style={styles.input}
          value={correo}
          onChangeText={setCorreo}
          placeholder="Correo electrónico"
          placeholderTextColor="#6b7280"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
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
<<<<<<< HEAD
<<<<<<< HEAD

        {/* Botón para saltar login (solo desarrollo) */}
        <Pressable
          style={styles.botonInvitado}
          onPress={entrarComoInvitado}
          accessibilityRole="button"
        >
          <Text style={styles.textoBotonInvitado}>
            Continuar como invitado (desarrollo)
          </Text>
        </Pressable>
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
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
<<<<<<< HEAD
<<<<<<< HEAD
  botonInvitado: {
    marginTop: 16,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#1e3a5f',
    borderWidth: 1,
    borderColor: '#3457ac',
  },
  textoBotonInvitado: {
    fontSize: 14,
    fontWeight: '600',
    color: '#93c5fd',
  },
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
});
