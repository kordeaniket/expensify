import { useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Automatically scrolls a FlatList or ScrollView to the top whenever the screen gains focus
export default function useScrollToTop() {
  const ref = useRef(null);

  useFocusEffect(
    useCallback(() => {
      const node = ref.current;
      if (!node) return;
      if (typeof node.scrollToOffset === 'function') {
        node.scrollToOffset({ offset: 0, animated: false });
      } else if (typeof node.scrollTo === 'function') {
        node.scrollTo({ y: 0, animated: false });
      }
    }, [])
  );

  return ref;
}
