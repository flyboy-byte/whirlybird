import { View } from 'react-native';

// The game lives in public/game; this is the React Native (web) shell around it.
export default function App() {
  return (
    <View style={{ height: '100dvh', width: '100%', overflow: 'hidden' }}>
      <iframe
        title="Whirlybird"
        allow="accelerometer; gyroscope; magnetometer"
        src="game/index.html"
        onLoad={(e) => e.target.contentWindow.focus()}
        style={{ border: 0, width: '100%', height: '100%' }}
      />
    </View>
  );
}
