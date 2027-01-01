import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useT, useTheme } from '../localization/useT';
import { useSettingsStore } from '../state/settingsStore';
import { I18nManager } from 'react-native';

export default function SettingsScreen() {
  const t = useT();
  const theme = useTheme();
  const nav = useNavigation<any>();
  const s = useSettingsStore();
  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => nav.goBack()}><Text style={[styles.back, { color: theme.primary }]}>←</Text></TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>{t('settings')}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Row label={t('darkMode')} theme={theme}>
          <Switch value={s.theme === 'dark'} onValueChange={() => s.toggleTheme()} />
        </Row>
        <Row label={t('language')} theme={theme}>
          <TouchableOpacity onPress={() => { s.toggleLanguage(); try { I18nManager.forceRTL(s.language === 'en'); } catch {} }} style={styles.chip}>
            <Text style={{ color: theme.text }}>{s.language === 'ar' ? 'العربية' : 'English'}</Text>
          </TouchableOpacity>
        </Row>
        <Row label={t('recoveryCopies')} theme={theme}>
          <Text style={{ color: theme.text }}>{s.recoveryCopies}</Text>
        </Row>
        <Row label={t('grid')} theme={theme}>
          <Switch value={s.gridEnabled} onValueChange={(v) => s.set({ gridEnabled: v })} />
        </Row>
        <Row label={t('rulers')} theme={theme}>
          <Switch value={s.rulersEnabled} onValueChange={(v) => s.set({ rulersEnabled: v })} />
        </Row>
        <Row label="Snap to grid" theme={theme}>
          <Switch value={s.snapToGrid} onValueChange={(v) => s.set({ snapToGrid: v })} />
        </Row>
        <Row label="Auto save delay (ms)" theme={theme}>
          <Text style={{ color: theme.text }}>{s.autoSaveDelay}</Text>
        </Row>
      </ScrollView>
    </View>
  );
}

function Row({ label, children, theme }: any) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, paddingTop: 48, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { fontSize: 18 },
  title: { fontSize: 20, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  label: { fontSize: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#8884' },
});
