import React, { useCallback, useMemo } from 'react';
import { Canvas, Rect, Circle, Line, Path, Text, Group } from 'react-native-skia';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useProjectStore } from '../state/projectStore';
import { useSettingsStore } from '../state/settingsStore';
import { DesignElement, TextElement, ShapeElement, ImageElement } from '../types';
import { matchFont } from 'react-native-skia';
import ImageNode from './ImageNode';

interface Props {
  width: number;
  height: number;
}

function renderElement(el: DesignElement) {
  const t = el.transform;
  const fill = el.fill.color;
  const opacity = el.opacity;
  switch (el.type) {
    case 'rect':
      return (
        <Rect key={el.id} x={t.x} y={t.y} width={t.width} height={t.height}
          color={fill} opacity={opacity} style="fill" />
      );
    case 'circle':
      return (
        <Circle key={el.id} cx={t.x + t.width / 2} cy={t.y + t.height / 2} r={Math.min(t.width, t.height) / 2}
          color={fill} opacity={opacity} style="fill" />
      );
    case 'triangle':
    case 'star':
    case 'polygon': {
      const path = `M ${t.x + t.width / 2} ${t.y} L ${t.x + t.width} ${t.y + t.height} L ${t.x} ${t.y + t.height} Z`;
      return <Path key={el.id} path={path} color={fill} opacity={opacity} style="fill" />;
    }
    case 'line':
    case 'arrow':
      return <Line key={el.id} p1={{ x: t.x, y: t.y }} p2={{ x: t.x + t.width, y: t.y + t.height }} color={fill} strokeWidth={el.stroke.width || 2} />;
    case 'text': {
      const te = el as TextElement;
      const font = matchFont({ fontFamily: 'System', fontSize: te.fontSize, fontStyle: 'normal', fontWeight: (te.fontWeight as any) || 'normal' });
      return <Text key={el.id} font={font} x={t.x} y={t.y + te.fontSize} text={te.text} color={fill} opacity={opacity} />;
    }
    case 'image':
      return <ImageNode key={el.id} el={el as ImageElement} />;
    case 'path':
      return <Path key={el.id} path={(el as ShapeElement).pathData || ''} color={fill} opacity={opacity} style="fill" />;
    default:
      return null;
  }
}

import { forwardRef } from 'react';
const CanvasView = forwardRef<any, Props>(({ width, height }, ref) => {
  const elements = useProjectStore((s) => s.elements);
  const selectedIds = useProjectStore((s) => s.selectedIds);
  const zoom = useProjectStore((s) => s.zoom);
  const panX = useProjectStore((s) => s.panX);
  const panY = useProjectStore((s) => s.panY);
  const setSelected = useProjectStore((s) => s.setSelected);
  const setPan = useProjectStore((s) => s.setPan);
  const updateElement = useProjectStore((s) => s.updateElement);
  const gridEnabled = useSettingsStore((s) => s.gridEnabled);
  const gridSize = useSettingsStore((s) => s.gridSize);

  const sorted = useMemo(() => [...elements].sort((a, b) => a.zIndex - b.zIndex), [elements]);

  const hitTest = useCallback((px: number, py: number) => {
    const cx = (px - panX) / zoom;
    const cy = (py - panY) / zoom;
    for (let i = sorted.length - 1; i >= 0; i--) {
      const el = sorted[i];
      if (!el.visible || el.locked) continue;
      const t = el.transform;
      if (cx >= t.x && cx <= t.x + t.width && cy >= t.y && cy <= t.y + t.height) return el.id;
    }
    return null;
  }, [sorted, panX, panY, zoom]);

  const dragStartRef = React.useRef<any>(null);
  const panStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = React.useRef<number>(zoom);

  const panGesture = Gesture.Pan()
    .onStart((e) => {
      const id = hitTest(e.x, e.y);
      if (id) {
        const el = useProjectStore.getState().elements.find((x) => x.id === id)!;
        dragStartRef.current = { id, x: e.x, y: e.y, elX: el.transform.x, elY: el.transform.y };
        runOnJS(setSelected)([id]);
      } else {
        dragStartRef.current = null;
        panStartRef.current = { x: panX, y: panY };
      }
    })
    .onUpdate((e) => {
      const ds = dragStartRef.current;
      if (ds) {
        const dx = (e.x - ds.x) / zoom;
        const dy = (e.y - ds.y) / zoom;
        const el = useProjectStore.getState().elements.find((x) => x.id === ds.id)!;
        runOnJS(updateElement)(ds.id, { transform: { ...el.transform, x: ds.elX + dx, y: ds.elY + dy } });
      } else if (panStartRef.current) {
        runOnJS(setPan)(panStartRef.current.x + e.translationX, panStartRef.current.y + e.translationY);
      }
    })
    .onEnd(() => {
      if (dragStartRef.current) {
        runOnJS(useProjectStore.getState().pushHistory)('move');
      }
      dragStartRef.current = null;
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      pinchStartRef.current = useProjectStore.getState().zoom;
    })
    .onUpdate((e) => {
      runOnJS(useProjectStore.getState().setZoom)(pinchStartRef.current * e.scale);
    });

  const tapGesture = Gesture.Tap().onEnd((e) => {
    const id = hitTest(e.x, e.y);
    runOnJS(setSelected)(id ? [id] : []);
  });

  const composed = Gesture.Simultaneous(Gesture.Exclusive(panGesture, tapGesture), pinchGesture);

  return (
    <GestureDetector gesture={composed}>
      <Canvas ref={ref} style={{ width, height, backgroundColor: 'transparent' }}>
        {gridEnabled && (
          <Group opacity={0.15}>
            {Array.from({ length: 40 }).map((_, i) => {
              const x = (i - 20) * gridSize;
              return <Line key={`gv${i}`} p1={{ x, y: -10000 }} p2={{ x, y: 10000 }} color="#888" strokeWidth={1} />;
            })}
            {Array.from({ length: 40 }).map((_, i) => {
              const y = (i - 20) * gridSize;
              return <Line key={`gh${i}`} p1={{ x: -10000, y }} p2={{ x: 10000, y }} color="#888" strokeWidth={1} />;
            })}
          </Group>
        )}
        <Group transform={[{ translateX: panX }, { translateY: panY }, { scale: zoom }]}>
          {sorted.filter((e) => e.visible).map((el) => renderElement(el))}
          {selectedIds.map((sid) => {
            const el = elements.find((e) => e.id === sid);
            if (!el) return null;
            const t = el.transform;
            return (
              <Group key={`sel-${sid}`}>
                <Rect x={t.x} y={t.y} width={t.width} height={t.height} color="#2563EB" style="stroke" strokeWidth={1.5} />
                {[
                  [t.x, t.y], [t.x + t.width, t.y], [t.x, t.y + t.height], [t.x + t.width, t.y + t.height],
                ].map(([hx, hy], i) => (
                  <Circle key={i} cx={hx} cy={hy} r={5} color="#2563EB" style="fill" />
                ))}
              </Group>
            );
          })}
        </Group>
      </Canvas>
    </GestureDetector>
  );
});
export default CanvasView;
