import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { API_BASE_URL } from '@/api/config';
import { getAccessToken } from '@/api/session';
import { getPostalImageSource } from '@/utils/postal-image';
import { palette } from '@/theme';

type Postal = {
  id: string;
  nombre: string;
  tags: string;
  archivo: string | null;
  descripcion: string;
  fechaCreacion: number | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getField(
  record: Record<string, unknown>,
  ...names: string[]
): unknown {
  const wantedNames = new Set(names.map((name) => name.toLowerCase()));
  const entry = Object.entries(record).find(([name]) =>
    wantedNames.has(name.toLowerCase()),
  );
  return entry?.[1];
}

function parsePostal(value: unknown): Postal {
  if (!isRecord(value)) {
    throw new Error('La API devolvió una postal con formato inválido.');
  }

  const id = getField(value, 'id', 'postalId');
  const nombre = getField(value, 'nombre');
  if (
    (typeof id !== 'string' && typeof id !== 'number') ||
    typeof nombre !== 'string'
  ) {
    throw new Error('La API devolvió una postal sin ID o nombre válido.');
  }

  const fechaValue = Object.entries(value).find(([key]) =>
    /fecha.*crea|crea.*fecha|created.?at|creation.?date|created.?on/i.test(key),
  )?.[1];
  const fechaCreacion =
    typeof fechaValue === 'string'
      ? Date.parse(fechaValue)
      : typeof fechaValue === 'number'
        ? fechaValue
        : Number.NaN;
  const tags = getField(value, 'tags');
  const archivo = getField(value, 'archivo', 'imagen', 'image');
  const descripcion = getField(value, 'descripcion', 'description');

  return {
    id: String(id),
    nombre,
    tags: typeof tags === 'string' ? tags : '',
    archivo: typeof archivo === 'string' ? archivo : null,
    descripcion: typeof descripcion === 'string' ? descripcion : '',
    fechaCreacion: Number.isFinite(fechaCreacion) ? fechaCreacion : null,
  };
}

async function requestPostales(): Promise<Postal[]> {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error('Inicia sesión para consultar las postales.');
  }

  const response = await fetch(`${API_BASE_URL}/api/Postales`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const responseText = await response.text();
  let payload: unknown;

  try {
    payload = JSON.parse(responseText);
  } catch {
    if (!response.ok) {
      throw new Error(
        responseText || `La solicitud falló (${response.status}).`,
      );
    }
    throw new Error('La API devolvió una respuesta inválida.');
  }

  if (!response.ok) {
    const message =
      typeof payload === 'string'
        ? payload
        : isRecord(payload)
          ? [payload.message, payload.detail, payload.title].find(
              (item): item is string => typeof item === 'string',
            )
          : undefined;
    throw new Error(message || `La solicitud falló (${response.status}).`);
  }

  const records = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.data)
      ? payload.data
      : null;
  if (!records) {
    throw new Error('La API no devolvió una lista de postales.');
  }

  return records
    .map(parsePostal)
    .sort(
      (left, right) =>
        (right.fechaCreacion ?? Number.NEGATIVE_INFINITY) -
        (left.fechaCreacion ?? Number.NEGATIVE_INFINITY),
    );
}

export default function Inicio() {
  const [busqueda, setBusqueda] = useState('');
  const [postales, setPostales] = useState<Postal[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);

  const reintentar = useCallback(() => {
    setCargando(true);
    setError(null);
    setRecarga((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function cargarPostales() {
      try {
        const resultado = await requestPostales();
        if (active) setPostales(resultado);
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'No fue posible cargar las postales.',
          );
        }
      } finally {
        if (active) setCargando(false);
      }
    }

    void cargarPostales();
    return () => {
      active = false;
    };
  }, [recarga]);

  const resultados = useMemo(
    () =>
      postales.filter((postal) =>
        postal.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()),
      ),
    [busqueda, postales],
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

        <Text style={styles.subtitulo}>Postales recientes</Text>

        {cargando ? (
          <ActivityIndicator
            style={styles.estadoCarga}
            color={palette.primary}
          />
        ) : null}

        {error ? (
          <View style={styles.estadoError}>
            <Text style={styles.textoError}>{error}</Text>
            <Pressable
              onPress={reintentar}
              accessibilityRole="button"
            >
              <Text style={styles.textoReintentar}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        {!cargando && !error
          ? resultados.map((postal) => (
              <Pressable
                key={postal.id}
                style={styles.tarjeta}
                onPress={() =>
                  router.push({
                    pathname: '/detalle_app',
                    params: {
                      id: postal.id,
                      name: postal.nombre,
                      archivo: postal.archivo ?? '',
                      descripcion: postal.descripcion,
                      tags: postal.tags,
                    },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Abrir postal ${postal.nombre}`}
              >
                <Image
                  source={getPostalImageSource(postal.archivo)}
                  style={styles.miniatura}
                  resizeMode="contain"
                  accessible
                  accessibilityLabel={`Imagen de ${postal.nombre}`}
                />
                <View style={styles.detalleTarjeta}>
                  <View style={styles.informacionPostal}>
                    <Text style={styles.nombrePostal}>{postal.nombre}</Text>
                    <Text style={styles.metaPostal}>
                      {postal.tags.trim() || 'Sin etiquetas'}
                    </Text>
                  </View>
                  <Text style={styles.flecha}>›</Text>
                </View>
              </Pressable>
            ))
          : null}

        {!cargando && !error && resultados.length === 0 ? (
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
    alignItems: 'stretch',
    minHeight: 82,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    backgroundColor: palette.surface,
  },
  miniatura: {
    width: '100%',
    maxWidth: 480,
    height: 200,
    alignSelf: 'center',
    marginBottom: 12,
    borderRadius: 12,
  },
  detalleTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  informacionPostal: {
    flex: 1,
  },
  nombrePostal: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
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
  estadoCarga: {
    marginTop: 32,
  },
  estadoError: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  textoError: {
    color: palette.muted,
    textAlign: 'center',
  },
  textoReintentar: {
    marginTop: 12,
    color: palette.primary,
    fontWeight: '700',
  },
  sinResultados: {
    paddingVertical: 24,
    color: palette.muted,
    textAlign: 'center',
  },
});
