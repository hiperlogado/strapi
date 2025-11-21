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
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    // Configure public permissions for upload plugin
    const publicRole = await strapi
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });

    if (publicRole) {
      // Log all permissions to debug
      const allPublicPerms = await strapi
        .query('plugin::users-permissions.permission')
        .findMany({
          where: { role: publicRole.id },
          limit: 200,
        });

      strapi.log.info('📋 All public role permissions:');
      allPublicPerms.forEach((perm: any) => {
        if (perm.action.includes('anexo')) {
          strapi.log.info(`  - ${perm.action} (enabled: ${perm.enabled})`);
        }
      });

      const actions = [
        'plugin::upload.content-api.find',
        'plugin::upload.content-api.findOne',
        'api::anexo.anexo.create',
      ];

      for (const action of actions) {
        const permission = await strapi
          .query('plugin::users-permissions.permission')
          .findOne({
            where: {
              role: publicRole.id,
              action,
            },
          });

        if (permission) {
          if (!permission.enabled) {
            await strapi
              .query('plugin::users-permissions.permission')
              .update({
                where: { id: permission.id },
                data: { enabled: true },
              });
            strapi.log.info(`  ✅ Enabled existing permission: ${action}`);
          } else {
            strapi.log.info(`  ℹ️ Permission already enabled: ${action}`);
          }
        } else {
          await strapi
            .query('plugin::users-permissions.permission')
            .create({
              data: {
                action,
                role: publicRole.id,
                enabled: true,
              },
            });
          strapi.log.info(`  ✅ Created and enabled permission: ${action}`);
        }
      }

      strapi.log.info('✅ Public permissions configured (upload + anexo)');
    }

    // Configure Autor role permissions for authentication
    const autorRole = await strapi
      .query('plugin::users-permissions.role')
      .findOne({ where: { name: 'Autor' } });

    if (!autorRole) {
      strapi.log.warn('⚠️ Role "Autor" not found. Skipping Autor permissions configuration.');
    } else {
      strapi.log.info('🔧 Configuring Autor role permissions...');

      const autorActions = [
        'plugin::users-permissions.auth.callback',
        'plugin::users-permissions.user.me',
      ];

      for (const action of autorActions) {
        const permission = await strapi
          .query('plugin::users-permissions.permission')
          .findOne({
            where: {
              role: autorRole.id,
              action,
            },
          });

        if (permission) {
          if (!permission.enabled) {
            await strapi
              .query('plugin::users-permissions.permission')
              .update({
                where: { id: permission.id },
                data: { enabled: true },
              });
            strapi.log.info(`  ✅ Enabled existing permission for Autor: ${action}`);
          } else {
            strapi.log.info(`  ℹ️ Permission already enabled for Autor: ${action}`);
          }
        } else {
          await strapi
            .query('plugin::users-permissions.permission')
            .create({
              data: {
                action,
                role: autorRole.id,
                enabled: true,
              },
            });
          strapi.log.info(`  ✅ Created and enabled permission for Autor: ${action}`);
        }
      }

      strapi.log.info('✅ Autor role permissions configured');
    }
  },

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
        
        extend type UploadFile {
          id: Int
        }
        
        extend type Projeto {
          id: Int
        }
      `,
      resolversConfig: {
        "Query.articleCount": {
          auth: false,
        },
        "Query.article": {
          auth: false,
        },
        "Query.articles": {
          auth: false,
        },
        "Query.anexo": {
          auth: false,
        },
        "Query.anexos": {
          auth: false,
        },
        "Query.projeto": {
          auth: false,
        },
        "Query.projetos": {
          auth: false,
        },
        "Query.usersPermissionsUser": {
          auth: false,
        },
        "Query.usersPermissionsUsers": {
          auth: false,
        },
        "Query.uploadFiles": {
          auth: false,
        },
        "Query.uploadFile": {
          auth: false,
        },
        "Mutation.createAnexo": {
          auth: false,
        },
        "Mutation.updateAnexo": {
          auth: false,
        },
        "Mutation.deleteAnexo": {
          auth: false,
        },
        "Article.anexos": {
          auth: false,
        },
        "UploadFile.id": {
          auth: false,
        },
        "Projeto.id": {
          auth: false,
        },
        "UsersPermissionsUser.projeto": {
          auth: false,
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
        },
        UploadFile: {
          id: {
            resolve(parent: any) {
              return parent.id;
            }
          }
        },
        Projeto: {
          id: {
            resolve(parent: any) {
              return parent.id;
            }
          }
        }
      },
    }));
  },
};