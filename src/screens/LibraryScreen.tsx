import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useT, useTheme } from '../localization/useT';

const CATS = ['Icons', 'Decorations', 'Shapes', 'Backgrounds', 'Frames', 'Effects', 'Ready Elements'];

export default function LibraryScreen() {
  const t = useT();
  const theme = useTheme();
  const nav = useNavigation<any>();
  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => nav.goBack()}><Text style={[styles.back, { color: theme.primary }]}>←</Text></TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>{t('library')}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 12, gap: 8 }}>
        {CATS.map((c) => (
          <TouchableOpacity key={c} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ fontSize: 24 }}>🎨</Text>
            <Text style={[styles.label, { color: theme.text }]}>{c}</Text>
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
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10, borderWidth: 1 },
  label: { fontSize: 14, fontWeight: '600' },
});
