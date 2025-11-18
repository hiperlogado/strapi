'use strict';

module.exports = {
  async create(ctx) {
    const { data } = ctx.request.body;

    // Se mandaram created_by_id no payload, use-o
    // Caso contrário, use o usuário autenticado
    const createdById =
      data.created_by_id || ctx.state.user?.id;

    // Remover created_by_id do payload para evitar conflito
    delete data.created_by_id;

    // Criar o artigo manualmente com o createdBy forçado
    const entry = await strapi.entityService.create('api::article.article', {
      data: {
        ...data,
        createdBy: createdById,  // aqui permitimos forçar o valor
      },
    });

    return entry;
  },
};