import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useT, useTheme } from '../localization/useT';
import { listProjects, restoreProject, deleteProject } from '../projects/projectStorage';

export default function TrashScreen() {
  const t = useT();
  const theme = useTheme();
  const nav = useNavigation<any>();
  const [items, setItems] = useState<any[]>([]);
  const reload = async () => setItems(await listProjects(true).then((r) => r.filter((x) => x.deleted)));
  useEffect(() => { reload(); }, []);
  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => nav.goBack()}><Text style={[styles.back, { color: theme.primary }]}>←</Text></TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>{t('trash')}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 12, gap: 8 }}>
        {items.map((p) => (
          <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.name, { color: theme.text }]}>{p.name}</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={async () => { await restoreProject(p.id); reload(); }}><Text style={{ color: theme.accent }}>Restore</Text></TouchableOpacity>
              <TouchableOpacity onPress={async () => { await deleteProject(p.id, true); reload(); }}><Text style={{ color: theme.danger }}>Delete</Text></TouchableOpacity>
            </View>
          </View>
        ))}
        {items.length === 0 && <Text style={{ color: theme.muted, textAlign: 'center', marginTop: 20 }}>Empty</Text>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, paddingTop: 48, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { fontSize: 18 },
  title: { fontSize: 20, fontWeight: '700' },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 10, borderWidth: 1 },
  name: { fontSize: 14, fontWeight: '600' },
});
