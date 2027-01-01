import { Image as SkImage, useImage } from 'react-native-skia';
import { ImageElement } from '../types';

export default function ImageNode({ el }: { el: ImageElement }) {
  const img = useImage(el.uri);
  if (!img) return null;
  const t = el.transform;
  return <SkImage image={img} x={t.x} y={t.y} width={t.width} height={t.height} fit="contain" opacity={el.opacity} />;
}
