/**
 * article controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::article.article', ({ strapi }) => ({
  async deleteMany(ctx) {
    const { filters } = ctx.request.body;

    if (!filters) {
      return ctx.badRequest('"filters" is required in the request body.');
    }

    try {
      const { count } = await strapi.db.query('api::article.article').deleteMany({
        where: filters,
      });

      return ctx.send({
        message: `${count} articles deleted successfully.`,
        count,
      });
    } catch (error) {
      return ctx.internalServerError('An error occurred while deleting articles.', { error: error.message });
    }
  },
}));