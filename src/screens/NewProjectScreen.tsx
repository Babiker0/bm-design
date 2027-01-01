import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Switch } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useT, useTheme } from '../localization/useT';
import { useProjectStore } from '../state/projectStore';
import { ProjectSettings } from '../types';
import { v4 as uuidv4 } from 'uuid';

const PRESETS = [
  { label: '1920×1080', w: 1920, h: 1080 },
  { label: '1080×1920', w: 1080, h: 1920 },
  { label: '1080×1080', w: 1080, h: 1080 },
  { label: '1080×1350', w: 1080, h: 1350 },
];

export default function NewProjectScreen() {
  const t = useT();
  const theme = useTheme();
  const nav = useNavigation<any>();
  const setProject = useProjectStore((s) => s.setProject);
  const setElements = useProjectStore((s) => s.setElements);

  const [name] = useState('Untitled');
  const [width, setWidth] = useState('1080');
  const [height, setHeight] = useState('1080');
  const [unit, setUnit] = useState<'px' | 'cm' | 'mm'>('px');
  const [dpi, setDpi] = useState('300');
  const [transparent, setTransparent] = useState(false);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape' | 'square'>('square');

  const applyPreset = (p: { w: number; h: number }) => {
    setWidth(String(p.w));
    setHeight(String(p.h));
  };

  const create = () => {
    const w = parseInt(width) || 1080;
    const h = parseInt(height) || 1080;
    const project: ProjectSettings = {
      id: uuidv4(),
      name,
      width: w,
      height: h,
      unit,
      dpi: Math.min(600, Math.max(72, parseInt(dpi) || 300)),
      backgroundTransparent: transparent,
      backgroundColor: bgColor,
      backgroundImage: null,
      orientation,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      thumbnail: null,
    };
    setProject(project);
    setElements([]);
    nav.replace('Editor', { projectId: project.id, newProject: true });
  };

  const Row = ({ label, children }: any) => (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      {children}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => nav.goBack()}>
          <Text style={[styles.back, { color: theme.primary }]}>← {t('cancel')}</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>{t('newProject')}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Row label={t('width' as any)}>
          <TextInput value={width} onChangeText={setWidth} keyboardType="numeric" style={[styles.input, { color: theme.text, borderColor: theme.border }]} />
        </Row>
        <Row label={t('height' as any)}>
          <TextInput value={height} onChangeText={setHeight} keyboardType="numeric" style={[styles.input, { color: theme.text, borderColor: theme.border }]} />
        </Row>
        <Row label={t('unit' as any)}>
          <View style={styles.segRow}>
            {(['px', 'cm', 'mm'] as const).map((u) => (
              <TouchableOpacity key={u} style={[styles.seg, unit === u && { backgroundColor: theme.primary }]} onPress={() => setUnit(u)}>
                <Text style={{ color: unit === u ? '#fff' : theme.text }}>{u.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Row>
        <Row label={t('dpi' as any)}>
          <TextInput value={dpi} onChangeText={setDpi} keyboardType="numeric" style={[styles.input, { color: theme.text, borderColor: theme.border }]} />
        </Row>
        <Row label={t('orientation' as any)}>
          <View style={styles.segRow}>
            {(['portrait', 'landscape', 'square'] as const).map((o) => (
              <TouchableOpacity key={o} style={[styles.seg, orientation === o && { backgroundColor: theme.primary }]} onPress={() => setOrientation(o)}>
                <Text style={{ color: orientation === o ? '#fff' : theme.text, fontSize: 11 }}>{t(o as any)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Row>
        <Row label={t('transparent' as any)}>
          <Switch value={transparent} onValueChange={setTransparent} />
        </Row>
        <Row label={t('background' as any)}>
          <TextInput value={bgColor} onChangeText={setBgColor} style={[styles.input, { color: theme.text, borderColor: theme.border }]} />
        </Row>

        <Text style={[styles.section, { color: theme.muted }]}>{'Presets'}</Text>
        <View style={styles.presetRow}>
          {PRESETS.map((p) => (
            <TouchableOpacity key={p.label} style={[styles.preset, { borderColor: theme.border }]} onPress={() => applyPreset(p)}>
              <Text style={{ color: theme.text, fontSize: 12 }}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={[styles.createBtn, { backgroundColor: theme.primary }]} onPress={create}>
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{t('create')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, paddingTop: 48, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { fontSize: 14, fontWeight: '600' },
  title: { fontSize: 20, fontWeight: '700' },
  content: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', flex: 1 },
  input: { borderWidth: 1, borderRadius: 8, padding: 8, width: 120, textAlign: 'center' },
  segRow: { flexDirection: 'row', gap: 6 },
  seg: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#8884' },
  section: { fontSize: 12, fontWeight: '700', marginTop: 12, marginBottom: 6, textTransform: 'uppercase' },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  preset: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  createBtn: { marginTop: 20, padding: 14, borderRadius: 12, alignItems: 'center' },
});
