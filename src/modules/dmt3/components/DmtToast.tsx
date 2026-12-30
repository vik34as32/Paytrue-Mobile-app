import React, { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';

const DmtToastComponent = () => {
  const toastMessage = useDmt3Store(state => state.toastMessage);
  const clearToast = useDmt3Store(state => state.clearToast);

  useEffect(() => {
    if (!toastMessage) {
      return undefined;
    }
    const timer = setTimeout(() => clearToast(), 2800);
    return () => clearTimeout(timer);
  }, [clearToast, toastMessage]);

  return (
    <Snackbar
      visible={Boolean(toastMessage)}
      onDismiss={clearToast}
      duration={2800}
      style={styles.snackbar}>
      {toastMessage ?? ''}
    </Snackbar>
  );
};

const styles = StyleSheet.create({
  snackbar: {
    marginBottom: 24,
  },
});

export const DmtToast = memo(DmtToastComponent);
