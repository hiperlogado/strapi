export default [
  'strapi::logger',
  'strapi::errors',

  // SECURITY com CSP personalizado
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': [
            "'self'",
            'data:',
            'blob:',
            'https://syjnulyuubltinny.public.blob.vercel-storage.com',
          ],
          'media-src': [
            "'self'",
            'data:',
            'blob:',
            'https://syjnulyuubltinny.public.blob.vercel-storage.com',
          ],
          upgradeInsecureRequests: null,
        },
      },
    },
  },

  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',

  // SESSION FIX — necessário para Railway
  {
    name: 'strapi::session',
    config: {
      trustProxy: true, // 👈 essencial
      cookie: {
        secure: true, // 👈 cookies só via HTTPS, agora permitido
        httpOnly: true,
        sameSite: 'none', // 👈 para permitir uso cross-site (Google OAuth)
      },
    },
  },

  'strapi::favicon',
  'strapi::public',
];
