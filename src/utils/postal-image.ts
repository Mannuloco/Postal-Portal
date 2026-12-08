import type { ImageSourcePropType } from 'react-native';

const imagenNoEncontrada = require('../../assets/images/no encontrada.png');
type MetroRequireContext = {
  keys(): string[];
  <T>(key: string): T;
};
type RequireWithContext = NodeRequire & {
  context(directory: string, recursive: boolean, filter: RegExp): MetroRequireContext;
};
const imagenesPostales = (require as RequireWithContext).context(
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
