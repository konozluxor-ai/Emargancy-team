import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'dev-dist/**/*', 'public/assets/**/*', 'android/**/*', 'ios/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
