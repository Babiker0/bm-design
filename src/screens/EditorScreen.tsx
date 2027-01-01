import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Modal, ScrollView, TextInput, Alert, Platform, PanResponder } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../localization/useT';
import { useProjectStore } from '../state/projectStore';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import CanvasView from '../canvas/CanvasView';
import { runAutoSave, scheduleAutoSave } from '../autosave/autosave';
import { saveSession } from '../recovery/session';
import { v4 as uuidv4 } from 'uuid';
import { TextElement, ShapeElement, ImageElement } from '../types';

const { width: W, height: H } = Dimensions.get('window');

const TOOL_GROUPS = [
  { id: 'select', label: 'Select', icon: '↖', tools: ['select', 'multi', 'lasso', 'rectSel', 'circleSel', 'selectAll', 'invert'] },
  { id: 'text', label: 'Text', icon: 'T', tools: ['addText'] },
  { id: 'shapes', label: 'Shapes', icon: '◼', tools: ['rect', 'circle', 'triangle', 'polygon', 'star', 'line', 'arrow'] },
  { id: 'image', label: 'Image', icon: '🖼', tools: ['importImage'] },
  { id: 'effects', label: 'Fx', icon: '✨', tools: ['shadow', 'glow', 'blur'] },
  { id: 'color', label: 'Color', icon: '🎨', tools: ['solid', 'linear', 'radial'] },
  { id: 'draw', label: 'Draw', icon: '✏', tools: ['pen', 'brush', 'eraser'] },
];

export default function EditorScreen() {
  const theme = useTheme();
  const nav = useNavigation<any>();
  const project = useProjectStore((s) => s.project);
  const elements = useProjectStore((s) => s.elements);
  const selectedIds = useProjectStore((s) => s.selectedIds);
  const zoom = useProjectStore((s) => s.zoom);
  const setZoom = useProjectStore((s) => s.setZoom);
  const setPan = useProjectStore((s) => s.setPan);
  const addElement = useProjectStore((s) => s.addElement);
  const removeElements = useProjectStore((s) => s.removeElements);
  const updateElement = useProjectStore((s) => s.updateElement);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const canUndo = useProjectStore((s) => s.canUndo());
  const canRedo = useProjectStore((s) => s.canRedo());

  const [showLayers, setShowLayers] = useState(false);
  const [showProps, setShowProps] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [activeToolGroup, setActiveToolGroup] = useState<string>('select');
  const [showExport, setShowExport] = useState(false);
  const canvasRef = useRef<any>(null);
  const [showProjectInfo, setShowProjectInfo] = useState(false);

  const canvasW = W;
  const canvasH = H * 0.55;

  useEffect(() => {
    const unsub = useProjectStore.subscribe((state) => {
      if (state.dirty && state.project) scheduleAutoSave('edit');
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    return () => {
      const s = useProjectStore.getState();
      if (s.project) {
        saveSession(s.project.id, { project: s.project, elements: s.elements, zoom: s.zoom, panX: s.panX, panY: s.panY, rotation: s.rotation }).catch(() => {});
      }
    };
  }, []);

  const pushHistory = useProjectStore((s) => s.pushHistory);

  const addText = () => {
    if (!project) return;
    const el: TextElement = {
      id: uuidv4(),
      type: 'text',
      name: 'Text',
      transform: { x: project.width / 4, y: project.height / 4, width: 200, height: 60, rotation: 0, scaleX: 1, scaleY: 1 },
      fill: { type: 'solid', color: '#FFFFFF', opacity: 1 },
      stroke: { enabled: false, color: '#000000', width: 1 },
      shadow: { enabled: false, color: '#000', offsetX: 2, offsetY: 2, blur: 4, opacity: 0.5 },
      opacity: 1,
      visible: true,
      locked: false,
      effects: [],
      parentId: null,
      zIndex: elements.length,
      text: 'Hello BM-DESIGN',
      fontFamily: 'System',
      fontSize: 32,
      fontWeight: 'normal',
      fontStyle: 'normal',
      letterSpacing: 0,
      lineHeight: 1.2,
      align: 'left',
      direction: 'auto',
      curved: false,
      curveRadius: 100,
      text3d: false,
      gradientText: false,
    };
    addElement(el);
    pushHistory('add text');
  };

  const addShape = (shape: string) => {
    if (!project) return;
    const el: ShapeElement = {
      id: uuidv4(),
      type: shape as any,
      name: shape,
      transform: { x: project.width / 3, y: project.height / 3, width: 120, height: 120, rotation: 0, scaleX: 1, scaleY: 1 },
      fill: { type: 'solid', color: '#2563EB', opacity: 1 },
      stroke: { enabled: false, color: '#000000', width: 1 },
      shadow: { enabled: false, color: '#000', offsetX: 2, offsetY: 2, blur: 4, opacity: 0.5 },
      opacity: 1,
      visible: true,
      locked: false,
      effects: [],
      parentId: null,
      zIndex: elements.length,
      sides: 5,
      cornerRadius: 0,
    };
    addElement(el);
    pushHistory('add shape');
  };

  const importImage = async () => {
    if (!project) return;
    const el: ImageElement = {
      id: uuidv4(),
      type: 'image',
      name: 'Image',
      transform: { x: 50, y: 50, width: 200, height: 200, rotation: 0, scaleX: 1, scaleY: 1 },
      fill: { type: 'solid', color: '#000', opacity: 1 },
      stroke: { enabled: false, color: '#000', width: 1 },
      shadow: { enabled: false, color: '#000', offsetX: 2, offsetY: 2, blur: 4, opacity: 0.5 },
      opacity: 1,
      visible: true,
      locked: false,
      effects: [],
      parentId: null,
      zIndex: elements.length,
      uri: 'https://picsum.photos/400',
      crop: null,
      flipH: false,
      flipV: false,
      brightness: 0,
      contrast: 0,
      saturation: 0,
      temperature: 0,
      shadows: 0,
      blur: 0,
      mask: null,
    };
    addElement(el);
    pushHistory('add image');
  };

  const selectedEl = elements.find((e) => selectedIds.includes(e.id));

  const updateSelected = (patch: any) => {
    if (!selectedEl) return;
    updateElement(selectedEl.id, patch);
  };

  const handleExport = async () => {
    setShowExport(false);
    if (Platform.OS === 'web') {
      Alert.alert('Export', 'Export is available in the Android build.');
      return;
    }
    try {
      const snap = canvasRef.current?.makeImageSnapshot?.();
      if (!snap) throw new Error('no snapshot');
      const b64 = await snap.encodeToBase64('PNG');
      const path = FileSystem.cacheDirectory + 'export.png';
      await FileSystem.writeAsStringAsync(path, b64, { encoding: FileSystem.EncodingType.Base64 });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(path);
      Alert.alert('Export', 'PNG exported.');
    } catch (e: any) {
      Alert.alert('Export failed', String(e?.message || e));
    }
  };

  const handleBack = async () => {
    await runAutoSave('exit');
    nav.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={handleBack}><Text style={[styles.topBtn, { color: theme.text }]}>←</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => runAutoSave('manual')}><Text style={[styles.topBtn, { color: theme.text }]}>💾</Text></TouchableOpacity>
        <TouchableOpacity onPress={undo} disabled={!canUndo}><Text style={[styles.topBtn, { color: canUndo ? theme.text : theme.muted }]}>↶</Text></TouchableOpacity>
        <TouchableOpacity onPress={redo} disabled={!canRedo}><Text style={[styles.topBtn, { color: canRedo ? theme.text : theme.muted }]}>↷</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setShowProjectInfo(true)}><Text style={[styles.topBtn, { color: theme.text }]}>ℹ</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setShowExport(true)}><Text style={[styles.topBtn, { color: theme.accent }]}>⬇</Text></TouchableOpacity>
        <View style={{ flex: 1 }} />
        <Text style={[styles.projName, { color: theme.text }]} numberOfLines={1}>{project?.name}</Text>
      </View>

      <View style={{ width: canvasW, height: canvasH, backgroundColor: theme.bg2 }}>
        {Platform.OS === 'web' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: theme.muted }}>Canvas (Skia) available on device</Text></View>
        ) : (
          <CanvasView ref={canvasRef} width={canvasW} height={canvasH} />
        )}
      </View>

      <View style={styles.zoomRow}>
        <TouchableOpacity onPress={() => setZoom(zoom / 1.2)}><Text style={[styles.zoomBtn, { color: theme.text }]}>−</Text></TouchableOpacity>
        <Text style={[styles.zoomText, { color: theme.text }]}>{Math.round(zoom * 100)}%</Text>
        <TouchableOpacity onPress={() => setZoom(zoom * 1.2)}><Text style={[styles.zoomBtn, { color: theme.text }]}>+</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => { setPan(0, 0); setZoom(1); }}><Text style={[styles.zoomBtn, { color: theme.text }]}>fit</Text></TouchableOpacity>
      </View>

      <View style={[styles.toolBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 8 }}>
          {TOOL_GROUPS.map((g) => (
            <TouchableOpacity key={g.id} style={[styles.toolGroup, activeToolGroup === g.id && { backgroundColor: theme.primary }]} onPress={() => { setActiveToolGroup(g.id); setShowTools(true); }}>
              <Text style={{ fontSize: 20 }}>{g.icon}</Text>
              <Text style={[styles.toolGroupLabel, { color: activeToolGroup === g.id ? '#fff' : theme.text }]}>{g.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 6, paddingRight: 8 }}>
          <TouchableOpacity onPress={() => setShowLayers(true)} style={styles.sideBtn}><Text style={{ color: theme.text }}>🗂</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => setShowProps(true)} style={styles.sideBtn}><Text style={{ color: theme.text }}>⚙</Text></TouchableOpacity>
        </View>
      </View>

      <Modal visible={showTools} transparent animationType="slide" onRequestClose={() => setShowTools(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>{TOOL_GROUPS.find((g) => g.id === activeToolGroup)?.label}</Text>
            <ScrollView horizontal contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
              {activeToolGroup === 'select' && ['select', 'multi'].map((t2) => (
                <TouchableOpacity key={t2} style={styles.toolChip}><Text style={{ color: theme.text }}>{t2}</Text></TouchableOpacity>
              ))}
              {activeToolGroup === 'text' && (
                <TouchableOpacity style={[styles.toolChip, { backgroundColor: theme.primary }]} onPress={() => { addText(); setShowTools(false); }}>
                  <Text style={{ color: '#fff' }}>+ Text</Text>
                </TouchableOpacity>
              )}
              {activeToolGroup === 'shapes' && ['rect', 'circle', 'triangle', 'polygon', 'star', 'line', 'arrow'].map((s) => (
                <TouchableOpacity key={s} style={[styles.toolChip, { backgroundColor: theme.primary }]} onPress={() => { addShape(s); setShowTools(false); }}>
                  <Text style={{ color: '#fff' }}>{s}</Text>
                </TouchableOpacity>
              ))}
              {activeToolGroup === 'image' && (
                <TouchableOpacity style={[styles.toolChip, { backgroundColor: theme.primary }]} onPress={() => { importImage(); setShowTools(false); }}>
                  <Text style={{ color: '#fff' }}>Import</Text>
                </TouchableOpacity>
              )}
              {activeToolGroup === 'effects' && ['shadow', 'glow', 'blur'].map((e) => (
                <TouchableOpacity key={e} style={styles.toolChip}><Text style={{ color: theme.text }}>{e}</Text></TouchableOpacity>
              ))}
              {activeToolGroup === 'color' && ['solid', 'linear', 'radial'].map((c) => (
                <TouchableOpacity key={c} style={styles.toolChip}><Text style={{ color: theme.text }}>{c}</Text></TouchableOpacity>
              ))}
              {activeToolGroup === 'draw' && ['pen', 'brush', 'eraser'].map((d) => (
                <TouchableOpacity key={d} style={styles.toolChip}><Text style={{ color: theme.text }}>{d}</Text></TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowTools(false)}><Text style={{ color: theme.muted }}>Close</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showLayers} transparent animationType="slide" onRequestClose={() => setShowLayers(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.surface, maxHeight: H * 0.9 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={[styles.sheetTitle, { color: theme.text, marginBottom: 0 }]}>Layers</Text>
              <TouchableOpacity onPress={() => undo()} disabled={!canUndo} style={styles.chip}>
                <Text style={{ color: canUndo ? theme.accent : theme.muted, fontSize: 12 }}>↶ Undo</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ color: theme.muted, fontSize: 11, marginBottom: 6 }}>Long-press a layer to bring it to front. Tap checkbox to select.</Text>
            <ScrollView style={{ maxHeight: H * 0.32 }}>
              {[...elements].reverse().map((el) => (
                <TouchableOpacity
                  key={el.id}
                  style={[styles.layerRow, { borderBottomColor: theme.border, backgroundColor: selectedIds.includes(el.id) ? theme.primary + '22' : 'transparent' }]}
                  onPress={() => useProjectStore.getState().toggleSelect(el.id)}
                  onLongPress={() => bringToFront(el.id)}
                  delayLongPress={350}
                >
                  <Text style={{ color: selectedIds.includes(el.id) ? theme.primary : theme.text, fontSize: 18, width: 22, textAlign: 'center' }}>
                    {selectedIds.includes(el.id) ? '☑' : '☐'}
                  </Text>
                  <Text style={{ fontSize: 14, width: 18, textAlign: 'center' }}>{el.type === 'text' ? 'T' : el.type === 'image' ? '🖼' : '◼'}</Text>
                  <Text style={[styles.layerName, { color: theme.text }]} numberOfLines={1}>{el.name}</Text>
                </TouchableOpacity>
              ))}
              {elements.length === 0 && <Text style={{ color: theme.muted, padding: 12 }}>No layers</Text>}
            </ScrollView>

            {selectedIds.length > 0 && (
              <View style={{ padding: 8, gap: 8, borderTopWidth: 1, borderTopColor: theme.border, marginTop: 6 }}>
                <Text style={{ color: theme.muted, fontSize: 11 }}>Selected: {selectedIds.length}</Text>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <ActionChip label="Bring Forward ↑" onPress={() => reorderSelected(1)} theme={theme} />
                  <ActionChip label="Send Backward ↓" onPress={() => reorderSelected(-1)} theme={theme} />
                  <ActionChip label="To Front" onPress={() => bringToFrontSelected()} theme={theme} />
                  <ActionChip label="To Back" onPress={() => sendToBackSelected()} theme={theme} />
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <ActionChip label="Merge" onPress={() => mergeSelected()} theme={theme} />
                  <ActionChip label="Align Center" onPress={() => alignSelected('center')} theme={theme} />
                  <ActionChip label="Align Left" onPress={() => alignSelected('left')} theme={theme} />
                  <ActionChip label="Align Top" onPress={() => alignSelected('top')} theme={theme} />
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <ActionChip label="←" onPress={() => nudge(-5, 0)} theme={theme} />
                  <ActionChip label="→" onPress={() => nudge(5, 0)} theme={theme} />
                  <ActionChip label="↑" onPress={() => nudge(0, -5)} theme={theme} />
                  <ActionChip label="↓" onPress={() => nudge(0, 5)} theme={theme} />
                </View>

                <View style={{ gap: 6 }}>
                  <Text style={{ color: theme.text, fontSize: 12 }}>Resize (drag slider)</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ color: theme.text, fontSize: 11, width: 14 }}>W</Text>
                    <SimpleSlider value={selectedEl?.transform.width ?? 100} min={10} max={600} onChange={(v) => selectedEl && updateElement(selectedEl.id, { transform: { ...selectedEl.transform, width: v } })} theme={theme} />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ color: theme.text, fontSize: 11, width: 14 }}>H</Text>
                    <SimpleSlider value={selectedEl?.transform.height ?? 100} min={10} max={600} onChange={(v) => selectedEl && updateElement(selectedEl.id, { transform: { ...selectedEl.transform, height: v } })} theme={theme} />
                  </View>
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <ActionChip label="Edit" onPress={() => { setShowLayers(false); setShowProps(true); }} theme={theme} />
                  <ActionChip label={selectedEl?.visible ? 'Hide' : 'Show'} onPress={() => selectedIds.forEach((id) => { const e = elements.find((x) => x.id === id); if (e) updateElement(id, { visible: !e.visible }); })} theme={theme} />
                  <ActionChip label={selectedEl?.locked ? 'Unlock' : 'Lock'} onPress={() => selectedIds.forEach((id) => { const e = elements.find((x) => x.id === id); if (e) updateElement(id, { locked: !e.locked }); })} theme={theme} />
                  <ActionChip label="Copy" onPress={() => copySelected()} theme={theme} />
                  <ActionChip label="Delete" onPress={() => removeElements(selectedIds)} theme={theme} danger />
                </View>
              </View>
            )}
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowLayers(false)}><Text style={{ color: theme.muted }}>Close</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showProps} transparent animationType="slide" onRequestClose={() => setShowProps(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.surface, maxHeight: H * 0.7 }]}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Properties</Text>
            <ScrollView contentContainerStyle={{ gap: 10, padding: 8 }}>
              {selectedEl ? (
                <>
                  <Text style={{ color: theme.muted, fontSize: 12 }}>{selectedEl.type} — {selectedEl.name}</Text>
                  <View style={styles.propRow}>
                    <Text style={{ color: theme.text }}>X</Text>
                    <TextInput value={String(Math.round(selectedEl.transform.x))} onChangeText={(v) => updateSelected({ transform: { ...selectedEl.transform, x: parseFloat(v) || 0 } })} keyboardType="numeric" style={[styles.propInput, { color: theme.text, borderColor: theme.border }]} />
                    <Text style={{ color: theme.text }}>Y</Text>
                    <TextInput value={String(Math.round(selectedEl.transform.y))} onChangeText={(v) => updateSelected({ transform: { ...selectedEl.transform, y: parseFloat(v) || 0 } })} keyboardType="numeric" style={[styles.propInput, { color: theme.text, borderColor: theme.border }]} />
                  </View>
                  <View style={styles.propRow}>
                    <Text style={{ color: theme.text }}>W</Text>
                    <TextInput value={String(Math.round(selectedEl.transform.width))} onChangeText={(v) => updateSelected({ transform: { ...selectedEl.transform, width: parseFloat(v) || 1 } })} keyboardType="numeric" style={[styles.propInput, { color: theme.text, borderColor: theme.border }]} />
                    <Text style={{ color: theme.text }}>H</Text>
                    <TextInput value={String(Math.round(selectedEl.transform.height))} onChangeText={(v) => updateSelected({ transform: { ...selectedEl.transform, height: parseFloat(v) || 1 } })} keyboardType="numeric" style={[styles.propInput, { color: theme.text, borderColor: theme.border }]} />
                  </View>
                  <View style={styles.propRow}>
                    <Text style={{ color: theme.text }}>Rot</Text>
                    <TextInput value={String(Math.round(selectedEl.transform.rotation))} onChangeText={(v) => updateSelected({ transform: { ...selectedEl.transform, rotation: parseFloat(v) || 0 } })} keyboardType="numeric" style={[styles.propInput, { color: theme.text, borderColor: theme.border }]} />
                    <Text style={{ color: theme.text }}>Opacity</Text>
                    <TextInput value={String(selectedEl.opacity)} onChangeText={(v) => updateSelected({ opacity: parseFloat(v) || 1 })} keyboardType="numeric" style={[styles.propInput, { color: theme.text, borderColor: theme.border }]} />
                  </View>
                  <View style={styles.propRow}>
                    <Text style={{ color: theme.text }}>Color</Text>
                    <TextInput value={selectedEl.fill.color} onChangeText={(v) => updateSelected({ fill: { ...selectedEl.fill, color: v } })} style={[styles.propInput, { color: theme.text, borderColor: theme.border, width: 120 }]} />
                  </View>
                  {selectedEl.type === 'text' && (
                    <>
                      <View style={styles.propRow}>
                        <Text style={{ color: theme.text }}>Size</Text>
                        <TextInput value={String((selectedEl as TextElement).fontSize)} onChangeText={(v) => updateSelected({ fontSize: parseFloat(v) || 12 })} keyboardType="numeric" style={[styles.propInput, { color: theme.text, borderColor: theme.border }]} />
                        <Text style={{ color: theme.text }}>Text</Text>
                      </View>
                      <TextInput value={(selectedEl as TextElement).text} onChangeText={(v) => updateSelected({ text: v })} style={[styles.propInput, { color: theme.text, borderColor: theme.border, width: '100%' }]} />
                    </>
                  )}
                </>
              ) : (
                <Text style={{ color: theme.muted }}>No selection</Text>
              )}
            </ScrollView>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowProps(false)}><Text style={{ color: theme.muted }}>Close</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showExport} transparent animationType="fade" onRequestClose={() => setShowExport(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Export</Text>
            <Text style={{ color: theme.muted, marginBottom: 8 }}>PNG / JPG / WEBP / PDF / SVG / INFINITY</Text>
            {['PNG', 'JPG', 'WEBP', 'PDF', 'SVG', 'INFINITY_PROJECT'].map((f) => (
              <TouchableOpacity key={f} style={styles.exportBtn} onPress={handleExport}>
                <Text style={{ color: theme.text }}>{f}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowExport(false)}><Text style={{ color: theme.muted }}>Close</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showProjectInfo} transparent animationType="fade" onRequestClose={() => setShowProjectInfo(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Project Info</Text>
            <Text style={{ color: theme.text }}>Name: {project?.name}</Text>
            <Text style={{ color: theme.text }}>Size: {project?.width} × {project?.height} {project?.unit}</Text>
            <Text style={{ color: theme.text }}>DPI: {project?.dpi}</Text>
            <Text style={{ color: theme.text }}>Elements: {elements.length}</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowProjectInfo(false)}><Text style={{ color: theme.muted }}>Close</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );

  function nudge(dx: number, dy: number) {
    const s = useProjectStore.getState();
    s.selectedIds.forEach((id) => {
      const el = s.elements.find((e) => e.id === id);
      if (el) updateElement(id, { transform: { ...el.transform, x: el.transform.x + dx, y: el.transform.y + dy } });
    });
    pushHistory('nudge');
  }

  function copySelected() {
    const s = useProjectStore.getState();
    s.selectedIds.forEach((id) => {
      const el = s.elements.find((e) => e.id === id);
      if (el) {
        const copy = { ...el, id: uuidv4(), name: el.name + ' copy', transform: { ...el.transform, x: el.transform.x + 10, y: el.transform.y + 10 }, zIndex: elements.length };
        addElement(copy);
      }
    });
    pushHistory('copy');
  }

  function bringToFront(id: string) {
    const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
    updateElement(id, { zIndex: maxZ + 1 });
    pushHistory('bring to front');
  }

  function reorderSelected(delta: number) {
    selectedIds.forEach((id) => {
      const el = elements.find((e) => e.id === id);
      if (el) updateElement(id, { zIndex: el.zIndex + delta });
    });
    pushHistory('reorder');
  }

  function bringToFrontSelected() {
    const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
    selectedIds.forEach((id, i) => updateElement(id, { zIndex: maxZ + 1 + i }));
    pushHistory('to front');
  }

  function sendToBackSelected() {
    const minZ = elements.reduce((m, e) => Math.min(m, e.zIndex), 0);
    selectedIds.forEach((id, i) => updateElement(id, { zIndex: minZ - selectedIds.length + i }));
    pushHistory('to back');
  }

  function mergeSelected() {
    if (selectedIds.length < 2) { Alert.alert('Merge', 'Select at least 2 layers.'); return; }
    const keep = selectedIds[0];
    const rest = selectedIds.slice(1);
    updateElement(keep, { name: 'Merged layer' });
    removeElements(rest);
    pushHistory('merge');
    Alert.alert('Merge', 'Layers merged (basic).');
  }

  function alignSelected(mode: string) {
    if (!project) return;
    selectedIds.forEach((id) => {
      const el = elements.find((e) => e.id === id);
      if (!el) return;
      if (mode === 'center') {
        updateElement(id, { transform: { ...el.transform, x: (project.width - el.transform.width) / 2 } });
      } else if (mode === 'left') {
        updateElement(id, { transform: { ...el.transform, x: 0 } });
      } else if (mode === 'top') {
        updateElement(id, { transform: { ...el.transform, y: 0 } });
      }
    });
    pushHistory('align');
  }
}


function ActionChip({ label, onPress, theme, danger }: { label: string; onPress: () => void; theme: any; danger?: boolean }) {
  return (
    <TouchableOpacity style={[styles.chip, danger && { borderColor: theme.danger }]} onPress={onPress}>
      <Text style={{ color: danger ? theme.danger : theme.text, fontSize: 11 }}>{label}</Text>
    </TouchableOpacity>
  );
}

function SimpleSlider({ value, min, max, onChange, theme }: { value: number; min: number; max: number; onChange: (v: number) => void; theme: any }) {
  const [width, setWidth] = useState(0);
  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  const ratio = (value - min) / (max - min);
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        if (width <= 0) return;
        const x = e.nativeEvent.locationX;
        onChange(clamp(min + (x / width) * (max - min)));
      },
      onPanResponderMove: (e) => {
        if (width <= 0) return;
        const x = e.nativeEvent.locationX;
        onChange(clamp(min + (x / width) * (max - min)));
      },
    })
  ).current;
  return (
    <View
      style={{ flex: 1, height: 24, justifyContent: 'center' }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      {...pan.panHandlers}
    >
      <View style={{ height: 4, backgroundColor: theme.border, borderRadius: 2 }} />
      <View style={{ position: 'absolute', left: 0, width: Math.max(0, ratio * width), height: 4, backgroundColor: theme.primary, borderRadius: 2 }} />
      <View style={{ position: 'absolute', left: Math.max(0, ratio * width - 8), top: 4, width: 16, height: 16, borderRadius: 8, backgroundColor: theme.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, borderBottomWidth: 1, gap: 6 },
  topBtn: { fontSize: 18, paddingHorizontal: 6 },
  projName: { fontSize: 13, fontWeight: '600', maxWidth: 120 },
  zoomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 4 },
  zoomBtn: { fontSize: 18, paddingHorizontal: 8 },
  zoomText: { fontSize: 12 },
  toolBar: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderTopWidth: 1 },
  toolGroup: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, minWidth: 52 },
  toolGroupLabel: { fontSize: 10, marginTop: 2 },
  sideBtn: { padding: 8, borderRadius: 8 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 12, maxHeight: '80%' },
  sheetTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  closeBtn: { alignItems: 'center', padding: 10, marginTop: 6 },
  layerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: 1 },
  layerName: { flex: 1, fontSize: 13 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#8884' },
  toolChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#8884' },
  propRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  propInput: { borderWidth: 1, borderRadius: 6, padding: 6, width: 70, textAlign: 'center' },
  exportBtn: { padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#8884', marginBottom: 6 },
});
