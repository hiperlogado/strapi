export default {
  routes: [
    {
      method: 'POST',
      path: '/articles',
      handler: 'article.create',
    },
  ],
};