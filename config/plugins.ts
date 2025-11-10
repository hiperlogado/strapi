export default ({ env }) => ({
  upload: {
    config: {
      provider: "strapi-provider-upload-vercel",
      providerOptions: {
        token: env('BLOB_READ_WRITE_TOKEN'),
		addRandomSuffix: true,
		cacheControlMaxAge: 31536000,
        folder: "uploads",
      },
    },
  },
});