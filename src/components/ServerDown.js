// ServerDownScreen.js

import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { BASE_URL } from './api/Api';
import { setServerDown } from './store/store';

export default function ServerDownScreen({
  message,
}) {

    const dispatch = useDispatch();
    useEffect(() => {
        const interval = setInterval(async () => {
          try {
            const res = await fetch(
              `${BASE_URL}app-employee-site-settings`,
              { method: 'POST' }
            );
      
            if (res.ok) {
              dispatch(setServerDown(false));
            }
          } catch {}
        }, 3000);
      
        return () => clearInterval(interval);
      }, []);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Server Unavailable
      </Text>

      <Text style={styles.message}>
        {message}
      </Text>

      <ActivityIndicator
        size="large"
        color={'#888'}
        style={{ marginTop: 20 ,}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },

  message: {
    marginTop: 10,
    textAlign: 'center',
  },
});