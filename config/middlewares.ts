export default [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  {
    name: 'strapi::session',
    config: {
      cookie: {
        secure: process.env.NODE_ENV === 'production', // Only secure in production
      },
    },
  },
  'strapi::favicon',
  'strapi::public',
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
];