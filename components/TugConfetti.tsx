import React, { useEffect, useState } from 'react';
import { View, Animated, Easing, Image } from 'react-native';

export default function TugConfetti({ visible, onDone }: { visible: boolean; onDone: () => void; }) {
  const [anim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      anim.setValue(0);
      Animated.timing(anim, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(onDone);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'none' }}>
      {[...Array(18)].map((_, i) => (
        <Animated.Image key={i} source={require('../assets/confetti.png')} style={{
          width: 16, height: 16, position: 'absolute', left: Math.random()*320,
          top: anim.interpolate({ inputRange: [0,1], outputRange: [-20, 500] }),
          transform: [{ rotate: `${Math.random()*360}deg` }]
        }} />
      ))}
    </View>
  );
}
