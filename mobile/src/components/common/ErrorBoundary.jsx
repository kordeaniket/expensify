import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, componentStack: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error?.message, error?.stack, info?.componentStack);
    this.setState({ componentStack: info?.componentStack || '' });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, componentStack: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const msg = this.state.error?.message || String(this.state.error || 'Unknown error');
    const stack = this.state.componentStack?.trim();

    return (
      <View style={styles.container}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>{msg}</Text>
        {stack ? (
          <ScrollView style={styles.stackBox} contentContainerStyle={{ padding: 10 }}>
            <Text style={styles.stackText}>{stack}</Text>
          </ScrollView>
        ) : null}
        <Pressable onPress={this.handleReset} style={styles.button}>
          <Text style={styles.buttonText}>Reload Screen</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F4F6FB',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#14182B',
    marginBottom: 8,
  },
  message: {
    fontSize: 13.5,
    color: '#E11D48',
    textAlign: 'center',
    marginBottom: 14,
  },
  stackBox: {
    width: '100%',
    maxHeight: 220,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE2EE',
    borderRadius: 12,
    marginBottom: 16,
  },
  stackText: {
    fontSize: 11,
    color: '#5D6682',
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: '#D99B06',
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
