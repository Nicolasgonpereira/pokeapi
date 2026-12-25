import next from 'eslint-config-next';

const eslintConfig = [
  {
    ignores: ['.agents/**', '.impeccable/**', '.next/**', 'node_modules/**'],
  },
  ...next,
  {
    // Direct CDN sprites via <img> avoid burning Vercel Free Image Optimization quota
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
];

export default eslintConfig;
