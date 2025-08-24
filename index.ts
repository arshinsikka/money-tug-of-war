import 'react-native-url-polyfill/auto';
import 'react-native-get-random-values';
import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';

export function App() {
  return <ExpoRoot context={require.context('./app')} />;
}

registerRootComponent(App);
