export default {
  config: {
    endpoint: '/graphql',
    shadowCRUD: true,
    playgroundAlways: true,
    depthLimit: 7,
    amountLimit: 100,
    apolloServer: {
      tracing: false,
    },
    filterableAttributes: {
      'plugin::users-permissions.user': ['projeto'],
    },
  },
};
