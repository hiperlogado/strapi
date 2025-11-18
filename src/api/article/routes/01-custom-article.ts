
export default {
  routes: [
    {
      method: 'POST',
      path: '/articles/delete-many',
      handler: 'article.deleteMany',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};