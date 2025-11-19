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

  {
    name: 'strapi::cors',
    config: {
      origin: ['*'],
      headers: [
        'Content-Type',
        'Authorization',
        'apollo-require-preflight',
        'x-apollo-operation-name',
      ],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      keepHeadersOnError: true,
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  {
    name: 'strapi::body',
    config: {
      formLimit: '100mb', // multipart data, such as files
      jsonLimit: '100mb', // json requests
      textLimit: '100mb', // text requests
      formidable: {
        maxFileSize: 100 * 1024 * 1024, // 100mb
      },
    },
  },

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