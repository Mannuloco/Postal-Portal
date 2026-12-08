import type { ImageSourcePropType } from 'react-native';

const imagenNoEncontrada = require('../../assets/images/no encontrada.png');
<<<<<<< HEAD
<<<<<<< HEAD
type MetroRequireContext = {
  keys(): string[];
  <T>(key: string): T;
};
type RequireWithContext = NodeRequire & {
  context(directory: string, recursive: boolean, filter: RegExp): MetroRequireContext;
};
const imagenesPostales = (require as RequireWithContext).context(
=======
const imagenesPostales = require.context(
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
const imagenesPostales = require.context(
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
  '../../assets/images',
  false,
  /\.(png|jpe?g|webp)$/i,
);
const clavesImagenes = new Map(
  imagenesPostales
    .keys()
    .map((key) => [key.slice(2).toLowerCase(), key] as const),
);

export function getPostalImageSource(
  archivo?: string | null,
): ImageSourcePropType {
  const fileName = archivo
    ?.trim()
    .split(/[\\/]/)
    .pop()
    ?.split(/[?#]/)[0]
    .toLowerCase();
  const imageKey = fileName ? clavesImagenes.get(fileName) : undefined;

  return imageKey
    ? imagenesPostales<ImageSourcePropType>(imageKey)
    : imagenNoEncontrada;
}
