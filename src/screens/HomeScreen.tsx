import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useT, useTheme } from '../localization/useT';
import { loadSession } from '../recovery/session';
import { useProjectStore } from '../state/projectStore';
import { loadProject } from '../projects/projectStorage';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const t = useT();
  const theme = useTheme();
  const nav = useNavigation<any>();
  const setProject = useProjectStore((s) => s.setProject);
  const setElements = useProjectStore((s) => s.setElements);
  const [showRestore, setShowRestore] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const sess = await loadSession();
      if (sess) {
        setSessionId(sess.projectId);
        setShowRestore(true);
      }
    })();
  }, []);

  const doRestore = async () => {
    if (!sessionId) { setShowRestore(false); return; }
    const rec = await loadProject(sessionId);
    if (rec) {
      setProject(rec.project);
      setElements(rec.elements);
      const sess = await loadSession();
      if (sess?.data) {
        const d = sess.data;
        useProjectStore.setState({ zoom: d.zoom ?? 1, panX: d.panX ?? 0, panY: d.panY ?? 0, rotation: d.rotation ?? 0 });
      }
      nav.navigate('Editor', { projectId: sessionId });
    }
    setShowRestore(false);
  };

  const items = [
    { key: 'newProject', icon: '＋', route: 'NewProject' },
    { key: 'openProject', icon: '📂', route: 'Projects' },
    { key: 'recentProjects', icon: '🕒', route: 'Projects' },
    { key: 'templates', icon: '🧩', route: 'Templates' },
    { key: 'importImage', icon: '🖼️', route: 'Library' },
    { key: 'importFont', icon: '🔤', route: 'Settings' },
    { key: 'library', icon: '🎨', route: 'Library' },
    { key: 'settings', icon: '⚙️', route: 'Settings' },
    { key: 'trash', icon: '🗑️', route: 'Trash' },
    { key: 'help', icon: '❓', route: 'Help' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>{t('appName')}</Text>
        <Text style={[styles.subtitle, { color: theme.muted }]}>Design Studio</Text>
      </View>
      <ScrollView contentContainerStyle={styles.grid}>
        {items.map((it) => (
          <TouchableOpacity
            key={it.key}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => nav.navigate(it.route)}
            activeOpacity={0.7}
          >
            <Text style={styles.icon}>{it.icon}</Text>
            <Text style={[styles.label, { color: theme.text }]}>{t(it.key as any)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={showRestore} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{t('restoreLast')}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.primary }]} onPress={doRestore}>
                <Text style={{ color: '#fff' }}>{t('restoreYes')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.border }]} onPress={() => setShowRestore(false)}>
                <Text style={{ color: theme.text }}>{t('restoreNo')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingTop: 48, borderBottomWidth: 1 },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, justifyContent: 'space-between' },
  card: {
    width: (width - 36) / 2,
    aspectRatio: 1.1,
    margin: 6,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  icon: { fontSize: 34, marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalCard: { padding: 20, borderRadius: 16, width: '80%' },
  modalTitle: { fontSize: 16, fontWeight: '700' },
  modalBtn: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
});
