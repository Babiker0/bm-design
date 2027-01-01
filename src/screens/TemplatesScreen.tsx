import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useT, useTheme } from '../localization/useT';

const TEMPLATES = ['Poster', 'Ad', 'Card', 'Logo', 'Social Post', 'News', 'Certificate', 'Event'];

export default function TemplatesScreen() {
  const t = useT();
  const theme = useTheme();
  const nav = useNavigation<any>();
  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => nav.goBack()}><Text style={[styles.back, { color: theme.primary }]}>←</Text></TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>{t('templates')}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {TEMPLATES.map((tpl) => (
          <TouchableOpacity key={tpl} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ fontSize: 28 }}>🧩</Text>
            <Text style={[styles.label, { color: theme.text }]}>{tpl}</Text>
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
  card: { width: '47%', aspectRatio: 1, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
});
