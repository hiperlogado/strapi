export default ({ env }) => ({
  proxy: {
    koa: true, // Confia nos cabeçalhos de proxy para o Koa
  },
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  url: env('URL', process.env.URL),
  app: {
    keys: env.array('APP_KEYS'),
  },
});