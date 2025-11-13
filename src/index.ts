import { Core } from '@strapi/strapi';

const recursivelyReplaceOperators = (data: any, operators: any): any => {
  if (Array.isArray(data)) {
    return data.map((item) => recursivelyReplaceOperators(item, operators));
  }

  if (data && typeof data === 'object' && !(data instanceof Date)) {
    const result: { [key: string]: any } = {};
    for (const [key, value] of Object.entries(data)) {
      const operator = operators[key];
      const newKey = operator ? operator.strapiOperator : key;
      result[newKey] = recursivelyReplaceOperators(value, operators);
    }
    return result;
  }

  return data;
};

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    const extensionService = strapi.plugin('graphql').service('extension');

    extensionService.use(({ nexus }) => ({
      typeDefs: `
        type Query {
          articleCount(filters: ArticleFiltersInput): Int
        }
        
        extend type Article {
          proximo: Int
        }
      `,
      resolversConfig: {
        "Query.articleCount": {
          auth: false, // <- torna público
        },
      },
      resolvers: {
        Query: {
          articleCount: {
            async resolve(parent: any, args: { filters?: any }, context: any) {
              const { operators } = strapi.plugin('graphql').service('builders').filters;
              const where = recursivelyReplaceOperators(args.filters, operators);

              const count = await strapi.db.query('api::article.article').count({ where });

              return count;
            },
          },
        },
        Article: {
          proximo: {
            resolve(parent: any, args: any, context: any) {
              if (!parent.datahora_fim) {
                return false;
              }
              const dataFim = new Date(parent.datahora_fim);
              const agora = new Date();
              return dataFim >= agora ? 1 : 0;
            }
          }
        }
      },
    }));
  },
};