import { useState, useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Accelerometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';

import HomeScreen from './src/screens/HomeScreen';
import HistoryScreen from './src/screens/HistoryScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [reading, setReading] = useState({ x: 0, y: 0, z: 0 });
  const [subscription, setSubscription] = useState(null);
  const [peakForce, setPeakForce] = useState(0);
  const [history, setHistory] = useState([]);

  const lastDominantAxis = useRef(null);
  const subscriptionRef = useRef(null);
  const isMountedRef = useRef(true);

  const getDominantAxisName = (data) => {
    const absX = Math.abs(data.x);
    const absY = Math.abs(data.y);
    const absZ = Math.abs(data.z);
    const max = Math.max(absX, absY, absZ);

    if (max === absX) return 'X';
    if (max === absY) return 'Y';
    return 'Z';
  };

  const removeSubscription = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }

    setSubscription(null);
  };

  const subscribe = async () => {
    const isAvailable = await Accelerometer.isAvailableAsync();
    if (!isAvailable || !isMountedRef.current) return;

    removeSubscription();
    setPeakForce(0);
    lastDominantAxis.current = null;

    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener((data) => {
      setReading(data);

      const totalForce = Math.sqrt(
        Math.pow(data.x, 2) + Math.pow(data.y, 2) + Math.pow(data.z, 2)
      );
      setPeakForce((prevPeak) => (totalForce > prevPeak ? totalForce : prevPeak));

      const currentAxisName = getDominantAxisName(data);

      if (lastDominantAxis.current && lastDominantAxis.current !== currentAxisName) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }

      lastDominantAxis.current = currentAxisName;
    });

    subscriptionRef.current = sub;
    setSubscription(sub);
  };

  const unsubscribe = () => {
    if (subscriptionRef.current) {
      removeSubscription();

      if (peakForce > 0) {
        const newRecord = {
          id: Date.now().toString(),
          value: peakForce,
          dominantAxis: getDominantAxisName(reading),
          time: new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        };
        setHistory((prevHistory) => [newRecord, ...prevHistory]);
      }
    }
  };

  useEffect(() => {
    subscribe();
    return () => {
      isMountedRef.current = false;
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
    };
  }, []);

  const getDominantAxis = () => {
    const axisName = getDominantAxisName(reading);

    if (axisName === 'X') return { name: 'X', color: '#00F0FF' };
    if (axisName === 'Y') return { name: 'Y', color: '#FF003C' };
    return { name: 'Z', color: '#FFF000' };
  };

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0F0F0F' },
          headerTintColor: '#00F0FF',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen name="Dashboard">
          {(props) => (
            <HomeScreen
              {...props}
              reading={reading}
              subscription={subscription}
              peakForce={peakForce}
              dominant={getDominantAxis()}
              subscribe={subscribe}
              unsubscribe={unsubscribe}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Histórico">
          {(props) => <HistoryScreen {...props} history={history} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
