import { palette } from '@/theme';
import {
  createCodeTask,
  deliverCodeTask,
  getCodeTask,
  resetMock,
  type CodeTask,
} from '@/api/coderabbit-client';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const POLL_INTERVAL_MS = 10_000;

function describeStatus(task: CodeTask | null) {
  if (!task) return '';
  if (task.pull_request_url) return 'Pull request creado. GitHub Actions validará los cambios.';
  switch (task.status) {
    case 'queued':
      return 'En cola en CodeRabbit.';
    case 'running':
    case 'revising':
    case 'applying':
      return 'CodeRabbit está trabajando en los cambios.';
    case 'patch_ready':
      return 'Parche listo; se está creando el pull request.';
    case 'completed':
      return 'La tarea terminó. No se recibió un pull request.';
    case 'failed':
    case 'canceled':
    case 'rejected':
      return 'La tarea terminó sin entregar cambios.';
    case 'stale':
      return 'La rama cambió desde que comenzó la tarea. Revisa CodeRabbit.';
    default:
      return `Estado de CodeRabbit: ${task.status}`;
  }
}

export default function CodeRabbitAgent() {
  const [instructions, setInstructions] = useState('');
  const [task, setTask] = useState<CodeTask | null>(null);
  const [sending, setSending] = useState(false);
  const [delivering, setDelivering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const pollInProgress = useRef(false);
  const deliveryRequested = useRef(false);
  const submissionId = useRef<string | null>(null);

  const refreshTask = useCallback(async (taskId: string) => {
    if (pollInProgress.current) return;
    pollInProgress.current = true;
    try {
      const result = await getCodeTask(taskId);
      setTask(result.task);
      setError(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo consultar el estado de la tarea.',
      );
    } finally {
      pollInProgress.current = false;
    }
  }, []);

  const deliverReadyTask = useCallback(async (taskId: string) => {
    if (deliveryRequested.current) return;
    deliveryRequested.current = true;
    setDelivering(true);
    setDeliveryError(null);
    try {
      const result = await deliverCodeTask(taskId);
      setTask(result.task);
    } catch (requestError) {
      setDeliveryError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo entregar el pull request.',
      );
    } finally {
      setDelivering(false);
    }
  }, []);

  useEffect(() => {
    if (
      !task?.task_id ||
      task.pull_request_url ||
      ['completed', 'failed', 'canceled', 'rejected', 'stale'].includes(task.status)
    ) {
      return;
    }
    let active = true;
    const taskId = task.task_id;
    const poll = async () => {
      if (active) await refreshTask(taskId);
    };
    void poll();
    const timer = setInterval(() => void poll(), POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [task?.task_id, task?.status, task?.pull_request_url, refreshTask]);

  useEffect(() => {
    if (task?.status === 'patch_ready' && task.task_id && !deliveryRequested.current) {
      void deliverReadyTask(task.task_id);
    }
  }, [task, deliverReadyTask]);

  async function submitRequest() {
    if (sending || instructions.trim().length < 5) return;
    setSending(true);
    setError(null);
    setDeliveryError(null);
    setTask(null);
    deliveryRequested.current = false;
    const requestId =
      submissionId.current ??
      `postal-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    submissionId.current = requestId;
    try {
      const result = await createCodeTask(instructions.trim(), requestId);
      setTask(result.task);
      setInstructions('');
      submissionId.current = null;
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo iniciar la tarea.',
      );
    } finally {
      setSending(false);
    }
  }

  const puedeEnviar = instructions.trim().length >= 5 && !sending;
  const tareaTerminada = Boolean(
    task &&
      (task.pull_request_url ||
        ['completed', 'failed', 'canceled', 'rejected', 'stale'].includes(task.status)),
  );

  function startNewTask() {
    resetMock();
    setTask(null);
    setError(null);
    setDeliveryError(null);
    deliveryRequested.current = false;
    submissionId.current = null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={styles.sobreTitulo}>SOLO ADMINISTRADORES</Text>
        <Text style={styles.titulo}>Agente de código</Text>
        <Text style={styles.descripcion}>
          Describe un cambio para el proyecto. CodeRabbit trabajará en una rama aislada;
          cuando el parche esté listo, se abrirá un pull request. No se fusionará automáticamente.
        </Text>

        <View style={styles.aviso}>
          <Text style={styles.avisoTexto}>
            Los checks de GitHub Actions validan lint, TypeScript y pruebas en el pull request.
            La validación no publica cambios en producción.
          </Text>
        </View>

        <TextInput
          style={styles.input}
          value={instructions}
          onChangeText={(value) => {
            setInstructions(value);
            submissionId.current = null;
          }}
          placeholder="Ej.: Agrega un filtro por etiquetas en Explorar y cubre el cambio con pruebas."
          placeholderTextColor={palette.muted}
          multiline
          maxLength={4000}
          textAlignVertical="top"
          editable={!sending && !task}
          accessibilityLabel="Instrucciones para el agente de código"
        />
        <Text style={styles.contador}>{instructions.length}/4000</Text>

        <Pressable
          style={[styles.botonPrincipal, !puedeEnviar && styles.botonDeshabilitado]}
          onPress={submitRequest}
          disabled={!puedeEnviar || Boolean(task)}
          accessibilityRole="button"
        >
          {sending ? (
            <ActivityIndicator color={palette.background} />
          ) : (
            <Text style={styles.textoBotonPrincipal}>Solicitar cambio</Text>
          )}
        </Pressable>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {task ? (
          <View style={styles.tarjetaTarea}>
            <Text style={styles.tituloTarea}>Tarea CodeRabbit</Text>
            <Text style={styles.estado}>{describeStatus(task)}</Text>
            {delivering ? (
              <View style={styles.progreso}>
                <ActivityIndicator color={palette.primary} />
                <Text style={styles.textoProgreso}>Creando pull request…</Text>
              </View>
            ) : null}
            {deliveryError ? (
              <View style={styles.bloqueError}>
                <Text style={styles.error}>{deliveryError}</Text>
                <Pressable
                  onPress={() => {
                    deliveryRequested.current = false;
                    void deliverReadyTask(task.task_id);
                  }}
                  accessibilityRole="button"
                >
                  <Text style={styles.enlace}>Reintentar entrega</Text>
                </Pressable>
              </View>
            ) : null}
            {task.pull_request_url ? (
              <Pressable
                onPress={() => void Linking.openURL(task.pull_request_url!)}
                accessibilityRole="link"
              >
                <Text style={styles.enlace}>Abrir pull request</Text>
              </Pressable>
            ) : null}
            {!['completed', 'failed', 'canceled', 'rejected', 'stale'].includes(task.status) ? (
              <View style={styles.progreso}>
                <ActivityIndicator size="small" color={palette.primary} />
                <Text style={styles.textoProgreso}>Actualizando cada 10 segundos</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {tareaTerminada ? (
          <Pressable
            style={styles.botonSecundario}
            onPress={startNewTask}
            accessibilityRole="button"
          >
            <Text style={styles.textoBotonSecundario}>Nueva petición</Text>
          </Pressable>
        ) : null}

        <Text style={styles.nota}>
          {process.env.EXPO_PUBLIC_CODERABBIT_AGENT_URL?.trim() ? (
            'La API de CodeRabbit y el repositorio deben configurarse en el servidor.\n' +
              'La clave de CodeRabbit no se almacena en la app.'
          ) : (
            'Modo desarrollo: simulando CodeRabbit sin backend real.\n' +
              'Configura EXPO_PUBLIC_CODERABBIT_AGENT_URL para usar el servicio real.'
          )}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.background },
  contenido: { flexGrow: 1, padding: 20 },
  sobreTitulo: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  titulo: { marginTop: 5, color: palette.text, fontSize: 27, fontWeight: '700' },
  descripcion: { marginTop: 10, marginBottom: 18, color: palette.muted, fontSize: 15, lineHeight: 22 },
  aviso: {
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    backgroundColor: palette.surface,
  },
  avisoTexto: { color: palette.muted, fontSize: 13, lineHeight: 20 },
  input: {
    minHeight: 150,
    padding: 14,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    backgroundColor: palette.surface,
    color: palette.text,
    fontSize: 15,
    lineHeight: 22,
  },
  contador: { marginTop: 6, color: palette.muted, fontSize: 12, textAlign: 'right' },
  botonPrincipal: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    borderRadius: 14,
    backgroundColor: palette.primary,
  },
  botonDeshabilitado: { opacity: 0.5 },
  textoBotonPrincipal: { color: palette.background, fontSize: 16, fontWeight: '700' },
  error: { marginTop: 12, color: palette.danger, lineHeight: 20 },
  tarjetaTarea: {
    padding: 16,
    marginTop: 22,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    backgroundColor: palette.surface,
  },
  tituloTarea: { color: palette.text, fontSize: 17, fontWeight: '700' },
  estado: { marginTop: 8, color: palette.muted, lineHeight: 21 },
  progreso: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  textoProgreso: { color: palette.muted, fontSize: 13 },
  enlace: { marginTop: 12, color: palette.primary, fontWeight: '700' },
  bloqueError: { marginTop: 4 },
  botonSecundario: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
  },
  textoBotonSecundario: { color: palette.primary, fontSize: 14, fontWeight: '700' },
  nota: { marginTop: 20, color: palette.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
