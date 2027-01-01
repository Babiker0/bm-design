import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useT, useTheme } from '../localization/useT';
import { listProjects, deleteProject, copyProject } from '../projects/projectStorage';
import { useProjectStore } from '../state/projectStore';

export default function ProjectsScreen() {
  const t = useT();
  const theme = useTheme();
  const nav = useNavigation<any>();
  const [projects, setProjects] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const setProject = useProjectStore((s) => s.setProject);
  const setElements = useProjectStore((s) => s.setElements);

  const reload = async () => setProjects(await listProjects());
  useEffect(() => { reload(); }, []);

  const open = async (id: string) => {
    const rec = await (await import('../projects/projectStorage')).loadProject(id);
    if (!rec) return;
    setProject(rec.project);
    setElements(rec.elements);
    nav.navigate('Editor', { projectId: id });
  };

  const filtered = projects.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => nav.goBack()}><Text style={[styles.back, { color: theme.primary }]}>←</Text></TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>{t('openProject')}</Text>
      </View>
      <TextInput value={query} onChangeText={setQuery} placeholder={t('search')} placeholderTextColor={theme.muted} style={[styles.search, { color: theme.text, borderColor: theme.border }]} />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 8 }}>
        {filtered.length === 0 && <Text style={{ color: theme.muted, textAlign: 'center', marginTop: 20 }}>{t('noProjects')}</Text>}
        {filtered.map((p) => (
          <TouchableOpacity key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={() => open(p.id)}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: theme.text }]}>{p.name}</Text>
              <Text style={{ color: theme.muted, fontSize: 11 }}>{new Date(p.updatedAt).toLocaleString()}</Text>
            </View>
            <TouchableOpacity onPress={async () => { const nid = await copyProject(p.id); if (nid) reload(); }}><Text style={{ color: theme.primary, marginRight: 8 }}>Copy</Text></TouchableOpacity>
            <TouchableOpacity onPress={async () => { await deleteProject(p.id); reload(); }}><Text style={{ color: theme.danger }}>Delete</Text></TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, paddingTop: 48, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { fontSize: 18 },
  title: { fontSize: 20, fontWeight: '700' },
  search: { margin: 12, borderWidth: 1, borderRadius: 8, padding: 8 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, borderWidth: 1, gap: 8 },
  name: { fontSize: 14, fontWeight: '600' },
});
