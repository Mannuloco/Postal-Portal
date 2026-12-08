import { API_BASE_URL } from '@/api/config';
import { getAccessToken } from '@/api/session';
import { palette } from '@/theme';
import { getPostalImageSource } from '@/utils/postal-image';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Comentario = {
  id: string;
  usuario: string;
  descripcion: string;
  fechaCreacion: string | null;
  fechaModificacion: string | null;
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

function getDate(
  record: Record<string, unknown>,
  names: string[],
): string | null {
  const value = getField(record, ...names);
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();
  }
  return null;
}

function parseComentario(value: unknown, index: number): Comentario {
  if (!isRecord(value)) {
    throw new Error('La API devolvió un comentario con formato inválido.');
  }

  const userValue = getField(
    value,
    'usuarioNombre',
    'nombreUsuario',
    'nombreAutor',
    'userName',
    'username',
    'autor',
    'usuario',
  );
  const nestedUser = isRecord(userValue) ? userValue : null;
  const userName =
    typeof userValue === 'string'
      ? userValue
      : nestedUser
        ? getField(nestedUser, 'nombre', 'name', 'nombreCompleto')
        : undefined;
  const descripcion = getField(
    value,
    'descripcion',
    'cuerpo',
    'contenido',
    'body',
  );
  const commentId = getField(value, 'id', 'comentarioId');

  if (typeof descripcion !== 'string') {
    throw new Error('La API devolvió un comentario sin descripción.');
  }

  return {
    id:
      typeof commentId === 'string' || typeof commentId === 'number'
        ? String(commentId)
        : String(index),
    usuario: typeof userName === 'string' ? userName : 'Usuario',
    descripcion,
    fechaCreacion: getDate(value, [
      'fechaCreacion',
      'createdAt',
      'createdOn',
    ]),
    fechaModificacion: getDate(value, [
      'fechaModificacion',
      'updatedAt',
      'modifiedAt',
    ]),
  };
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

async function requestComments(postalId: string): Promise<Comentario[]> {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error('Inicia sesión para consultar los comentarios.');
  }

  const response = await fetch(
    `${API_BASE_URL}/api/Comentarios/postal/${encodeURIComponent(postalId)}`,
    {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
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
    throw new Error('La API no devolvió una lista de comentarios.');
  }

  return records.map(parseComentario);
}

export default function DetalleApp() {
  const { id, name, color, archivo, descripcion, tags } =
    useLocalSearchParams<{
      id?: string;
      name?: string;
      color?: string;
      archivo?: string;
      descripcion?: string;
      tags?: string;
    }>();
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [cargandoComentarios, setCargandoComentarios] = useState(true);
  const [errorComentarios, setErrorComentarios] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const postalId = typeof id === 'string' ? id : undefined;
  const nombre = typeof name === 'string' ? name : 'Postal de la comunidad';
  const autor = 'autor ejemplo';
  const textoDescripcion =
    typeof descripcion === 'string' && descripcion.trim()
      ? descripcion
      : 'Descripción no disponible.';
  const tagsPostal =
    typeof tags === 'string' && tags.trim() ? tags : 'Sin etiquetas';
  const colorPreview =
    typeof color === 'string' && /^#[\da-f]{6}$/i.test(color)
      ? color
      : palette.primary;

  const reintentarComentarios = useCallback(() => {
    setCargandoComentarios(true);
    setErrorComentarios(null);
    setRecarga((current) => current + 1);
  }, []);

  useEffect(() => {
    const requestId = postalId;
    if (!requestId) return;
    let active = true;

    async function cargarComentarios(comentarioPostalId: string) {
      try {
        const resultado = await requestComments(comentarioPostalId);
        if (active) setComentarios(resultado);
      } catch (requestError) {
        if (active) {
          setErrorComentarios(
            requestError instanceof Error
              ? requestError.message
              : 'No fue posible cargar los comentarios.',
          );
        }
      } finally {
        if (active) setCargandoComentarios(false);
      }
    }

    void cargarComentarios(requestId);
    return () => {
      active = false;
    };
  }, [postalId, recarga]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.marcoImagen, { backgroundColor: colorPreview }]}>
          <Image
            source={getPostalImageSource(
              typeof archivo === 'string' ? archivo : undefined,
            )}
            style={styles.imagen}
            resizeMode="contain"
            accessible
            accessibilityLabel={`Imagen de ${nombre}`}
          />
        </View>

        <View style={styles.encabezado}>
          <Text style={styles.titulo}>{nombre}</Text>
          <Text style={styles.autor}>{autor}</Text>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.tituloSeccion}>Descripción</Text>
          <Text style={styles.descripcion}>{textoDescripcion}</Text>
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

        <View style={styles.tarjeta}>
          <Text style={styles.tituloSeccion}>Tags</Text>
          <Text style={styles.descripcion}>{tagsPostal}</Text>
        </View>

        <View style={styles.seccionComentarios}>
          <Text style={styles.tituloSeccion}>Comentarios</Text>
          {!postalId ? (
            <Text style={styles.textoEstado}>
              No se identificó la postal para cargar sus comentarios.
            </Text>
          ) : null}
          {postalId && cargandoComentarios ? (
            <ActivityIndicator
              style={styles.indicador}
              color={palette.primary}
            />
          ) : null}
          {errorComentarios ? (
            <View style={styles.estadoError}>
              <Text style={styles.textoEstado}>{errorComentarios}</Text>
              <Pressable
                onPress={reintentarComentarios}
                accessibilityRole="button"
              >
                <Text style={styles.textoReintentar}>Reintentar</Text>
              </Pressable>
            </View>
          ) : null}
          {postalId &&
          !cargandoComentarios &&
          !errorComentarios &&
          comentarios.length === 0 ? (
            <Text style={styles.textoEstado}>Esta postal aún no tiene comentarios.</Text>
          ) : null}
          {!cargandoComentarios && !errorComentarios
            ? comentarios.map((comentario) => (
                <View key={comentario.id} style={styles.tarjetaComentario}>
                  <Text style={styles.autorComentario}>
                    {comentario.usuario}
                  </Text>
                  <Text style={styles.descripcionComentario}>
                    {comentario.descripcion}
                  </Text>
                  <View style={styles.fechasComentario}>
                    
                    <Text style={styles.fechaComentario}>
                      {formatDate(comentario.fechaModificacion)}
                    </Text>
                  </View>
                </View>
              ))
            : null}
        </View>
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
  encabezado: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    marginBottom: 20,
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
    marginBottom: 20,
    borderRadius: 14,
    backgroundColor: palette.primary,
  },
  textoBoton: {
    color: palette.background,
    fontSize: 16,
    fontWeight: '700',
  },
  seccionComentarios: {
    width: '100%',
    maxWidth: 480,
    marginBottom: 24,
  },
  indicador: {
    marginVertical: 20,
  },
  estadoError: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  textoEstado: {
    paddingVertical: 12,
    color: palette.muted,
    textAlign: 'center',
  },
  textoReintentar: {
    marginTop: 8,
    color: palette.primary,
    fontWeight: '700',
  },
  tarjetaComentario: {
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    backgroundColor: palette.surface,
  },
  autorComentario: {
    marginBottom: 8,
    color: palette.text,
    fontSize: 15,
    fontWeight: '700',
  },
  descripcionComentario: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  fechasComentario: {
    alignItems: 'flex-end',
    marginTop: 12,
  },
  fechaComentario: {
    color: palette.muted,
    fontSize: 11,
    textAlign: 'right',
  },
});
