import React from 'react';
import { Text } from 'react-native';
import { typography } from '../../theme';

// variant: h1 | h2 | body | caption
export default React.memo(function AppText({ variant = 'body', style, ...rest }) {
  return <Text style={[typography[variant], style]} {...rest} />;
});
