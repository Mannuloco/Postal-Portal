import { palette } from '@/theme';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: palette.background } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="detalle_app" options={{ title: 'Detalle de postal' }}>
        <Stack.Header
          style={{
            backgroundColor: palette.background,
            color: palette.text,
            shadowColor: 'transparent',
          }}
        />
      </Stack.Screen>
      <Stack.Screen name="subir_app" options={{ title: 'Subir postal' }}>
        <Stack.Header
          style={{
            backgroundColor: palette.background,
            color: palette.text,
            shadowColor: 'transparent',
          }}
        />
      </Stack.Screen>
<<<<<<< HEAD
<<<<<<< HEAD
      <Stack.Screen name="coderabbit_app" options={{ title: 'Agente de código' }}>
        <Stack.Header
          style={{
            backgroundColor: palette.background,
            color: palette.text,
            shadowColor: 'transparent',
          }}
        />
      </Stack.Screen>
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
    </Stack>
  );
}
