export default ({ env }) => ({
  proxy: true, 
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  url: env('URL', process.env.URL),
  app: {
    keys: env.array('APP_KEYS'),
  },
});