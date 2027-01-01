import 'react-native-reanimated';
import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSettingsStore } from './src/state/settingsStore';
import { I18nManager } from 'react-native';
import { RootStackParamList } from './src/navigation/types';
import HomeScreen from './src/screens/HomeScreen';
import EditorScreen from './src/screens/EditorScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TemplatesScreen from './src/screens/TemplatesScreen';
import ProjectsScreen from './src/screens/ProjectsScreen';
import TrashScreen from './src/screens/TrashScreen';
import HelpScreen from './src/screens/HelpScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import NewProjectScreen from './src/screens/NewProjectScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const theme = useSettingsStore((s) => s.theme);
  const lang = useSettingsStore((s) => s.language);
  React.useEffect(() => { try { I18nManager.forceRTL(lang === 'ar'); } catch {} }, [lang]);
  const isDark = theme === 'dark' || (theme === 'auto' ? true : false);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: isDark ? '#0B1220' : '#F5F7FB' },
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Editor" component={EditorScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Templates" component={TemplatesScreen} />
            <Stack.Screen name="Projects" component={ProjectsScreen} />
            <Stack.Screen name="Trash" component={TrashScreen} />
            <Stack.Screen name="Help" component={HelpScreen} />
            <Stack.Screen name="Library" component={LibraryScreen} />
            <Stack.Screen name="NewProject" component={NewProjectScreen} options={{ presentation: 'modal' }} />
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
