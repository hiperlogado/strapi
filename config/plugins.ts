export default ({ env }) => ({
  upload: {
    config: env('BLOB_READ_WRITE_TOKEN')
      ? {
          provider: "strapi-provider-upload-vercel",
          providerOptions: {
            token: env('BLOB_READ_WRITE_TOKEN'),
            sizeLimit: 104857600, // 100mb in bytes
            addRandomSuffix: true,
            cacheControlMaxAge: 31536000,
            folder: "uploads",
          },
        }
      : {
          provider: "local",
        },
  },
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET'),
      providers: {
        google: {
          enabled: true,
          key: env('GOOGLE_KEY'),
          secret: env('GOOGLE_SECRET'),
        },
      },
    },
  },
  'documentation': {
    enabled: true,
    config: {
      openapi: '3.0.0',
      info: {
        version: '1.0.0',
        title: 'DOCUMENTATION',
        description: '',
        termsOfService: 'YOUR_TERMS_OF_SERVICE_URL',
        contact: {
          name: 'TEAM',
          email: 'contact-email@something.io',
          url: 'WEBSITE_URL'
        },
        license: {
          name: 'Apache 2.0',
          url: 'https://www.apache.org/licenses/LICENSE-2.0.html'
        },
      },
      'x-strapi-config': {
        // Leave empty to ignore
        plugins: [ 'users-permissions'],
        // Leave empty to ignore
        path: '/documentation',
      },
      servers: [
        { url: '', description: 'Development server' },
      ],
      externalDocs: {
        description: 'Find out more',
        url: 'https://docs.strapi.io/developer-docs/latest/getting-started/introduction.html'
      },
      security: [ { bearerAuth: [] } ]
    }
  }
});