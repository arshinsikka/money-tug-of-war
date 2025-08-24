import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { Easing, useSharedValue, withTiming, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';

interface Props {
  diff: number; // cents advantage to me
  me: any;
  friend: any;
}

export default function RopeTug({ diff, me, friend }: Props) {
  const target = Math.max(-1, Math.min(1, diff / 2000)); // $20 swing = full pull
  const pos = useSharedValue(0);

  useEffect(() => {
    pos.value = withTiming(target, { duration: 1200, easing: Easing.out(Easing.cubic) });
  }, [target]);

  const bagStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: pos.value * 120 },
      { rotate: `${pos.value * 6}deg` }
    ]
  }));

  const ropeStyle = useAnimatedStyle(() => ({
    transform: [ { rotate: `${pos.value * 2}deg` } ]
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.ropeWrap, ropeStyle]}>
        <Svg width="100%" height="8">
          <Rect x={0} y={0} width="100%" height={8} fill="#C4A484" rx={4} />
        </Svg>
      </Animated.View>

      <View style={styles.avatarsRow}>
        <View style={styles.avatar}>
          <Text style={styles.initials}>{(me?.display_name || 'You').slice(0,1)}</Text>
        </View>
        <Animated.View style={[styles.bag, bagStyle]}>
          <View style={styles.bagCircle}><Text style={{color:'#fff', fontWeight:'800'}}>$</Text></View>
        </Animated.View>
        <View style={styles.avatar}>
          <Text style={styles.initials}>{(friend?.display_name || 'F').slice(0,1)}</Text>
        </View>
      </View>

      <Text style={{ textAlign: 'center', marginTop: 10, color: '#666' }}>Pull the rope by finishing tasks. Coins fly when balances change 💸</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 32 },
  ropeWrap: { width: '90%', height: 8, alignItems: 'center' },
  avatarsRow: { marginTop: 40, width: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#0EA5E9', alignItems: 'center', justifyContent: 'center' },
  initials: { color: 'white', fontWeight: '800', fontSize: 24 },
  bag: { width: 64, height: 64, marginHorizontal: 20, alignItems:'center', justifyContent:'center' },
  bagCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#10B981', alignItems:'center', justifyContent:'center' }
});
