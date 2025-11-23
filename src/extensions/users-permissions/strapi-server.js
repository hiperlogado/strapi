'use strict';

module.exports = (plugin) => {
  const originalCallback = plugin.controllers.auth.callback;

  plugin.controllers.auth.callback = async (ctx) => {
    // Executa a lógica original do callback
    await originalCallback(ctx);

    // Se o login foi bem-sucedido e existe um usuário no corpo da resposta
    if (ctx.body.user) {
      // Busca o usuário novamente, mas desta vez populando o 'role'
      const userWithRole = await strapi.entityService.findOne(
        'plugin::users-permissions.user',
        ctx.body.user.id,
        { populate: ['role'] }
      );

      // Substitui o objeto do usuário na resposta pelo que contém o 'role'
      if (userWithRole) {
        // Remove dados sensíveis ou desnecessários antes de enviar
        const sanitizedUser = await strapi.plugin('users-permissions').service('user').sanitizeUser(userWithRole);
        ctx.body.user = sanitizedUser;
      }
    }
  };

  // Allow filtering by projeto relation in GraphQL
  if (plugin.config) {
    plugin.config['graphql'] = {
      ...(plugin.config['graphql'] || {}),
      filterableAttributes: ['projeto'],
    };
  }

  return plugin;
};