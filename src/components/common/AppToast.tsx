import React, { memo, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';

type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
}

let showToastImpl: ((message: string, type?: ToastType) => void) | null = null;

export const showToast = (message: string, type: ToastType = 'info') => {
  const text =
    typeof message === 'string'
      ? message
      : message == null
        ? ''
        : String(message);
  if (!text.trim()) {
    return;
  }
  try {
    showToastImpl?.(text, type);
  } catch {
    // never crash the app from toast
  }
};

const AppToastComponent = () => {
  const [state, setState] = useState<ToastState>({
    visible: false,
    message: '',
    type: 'info',
  });

  useEffect(() => {
    showToastImpl = (message, type = 'info') => {
      setState({ visible: true, message, type });
    };
    return () => {
      showToastImpl = null;
    };
  }, []);

  return (
    <Snackbar
      visible={state.visible}
      onDismiss={() => setState(prev => ({ ...prev, visible: false }))}
      duration={3200}
      style={[
        styles.snackbar,
        state.type === 'success' && styles.success,
        state.type === 'error' && styles.error,
      ]}
      action={{
        label: 'OK',
        labelStyle: styles.action,
        onPress: () => setState(prev => ({ ...prev, visible: false })),
      }}>
      {state.message}
    </Snackbar>
  );
};

const styles = StyleSheet.create({
  snackbar: {
    backgroundColor: Colors.heading,
    marginBottom: 24,
  },
  success: {
    backgroundColor: Colors.successDark,
  },
  error: {
    backgroundColor: Colors.danger,
  },
  action: {
    color: Colors.white,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
});

export const AppToast = memo(AppToastComponent);
