'use strict';

const fs = require('fs-extra');
const path = require('path');
const mime = require('mime-types');
const { categories, authors, articles, global, about } = require('../data/data.json');

async function seedExampleApp() {
  try {
    console.log('Setting up the template...');
    await importSeedData();
    console.log('Ready to go');
  } catch (error) {
    console.log('Could not import seed data');
    console.error(error);
  }
}

async function setPublicPermissions(newPermissions) {
  // Find the ID of the public role
  const publicRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: {
      type: 'public',
    },
  });

  // Create the new permissions and link them to the public role
  const allPermissionsToCreate = [];
  Object.keys(newPermissions).map((controller) => {
    const actions = newPermissions[controller];
    const permissionsToCreate = actions.map(async (action) => {
      const permission = await strapi.query('plugin::users-permissions.permission').findOne({
        where: {
          action: `api::${controller}.${controller}.${action}`,
          role: publicRole.id,
        },
      });
      if (!permission) {
        return strapi.query('plugin::users-permissions.permission').create({
          data: {
            action: `api::${controller}.${controller}.${action}`,
            role: publicRole.id,
          },
        });
      }
    });
    allPermissionsToCreate.push(...permissionsToCreate);
  });
  await Promise.all(allPermissionsToCreate);
}

async function setAuthenticatedPermissions() {
  const authenticatedRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'authenticated' },
  });

  if (!authenticatedRole) {
    console.log('Authenticated role not found. Skipping permissions.');
    return;
  }

  const permissionsToGrant = [
    'plugin::users-permissions.user.me',
    'plugin::users-permissions.role.find',
  ];

  for (const action of permissionsToGrant) {
    const permission = await strapi.query('plugin::users-permissions.permission').findOne({
      where: {
        action,
        role: authenticatedRole.id,
      },
    });

    if (!permission) {
      await strapi.query('plugin::users-permissions.permission').create({
        data: {
          action,
          role: authenticatedRole.id,
        },
      });
      console.log(`Created permission: ${action} for authenticated`);
    }
  }
}

async function setAuthorPermissions() {
  const authorRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'author' },
  });

  if (!authorRole) {
    console.log('Author role not found. Skipping permissions.');
    return;
  }

  const permissions = [
    // Artigos: criar, listar, editar, apagar (apenas próprios)
    { controller: 'article', actions: ['create', 'find', 'findOne', 'update', 'delete'] },
    // Anexos: criar, listar, editar, publicar (apenas próprios)
    { controller: 'anexo', actions: ['create', 'find', 'findOne', 'update', 'publish'] },
    // Tags: criar, listar, publicar (não editar)
    { controller: 'tag', actions: ['create', 'find', 'findOne', 'publish'] },
    // Categoria: associar (find, findOne para listar e associar)
    { controller: 'category', actions: ['find', 'findOne'] },
  ];

  for (const perm of permissions) {
    for (const action of perm.actions) {
      const permission = await strapi.query('plugin::users-permissions.permission').findOne({
        where: {
          action: `api::${perm.controller}.${perm.controller}.${action}`,
          role: authorRole.id,
        },
      });
      if (!permission) {
        await strapi.query('plugin::users-permissions.permission').create({
          data: {
            action: `api::${perm.controller}.${perm.controller}.${action}`,
            role: authorRole.id,
          },
        });
        console.log(`Created permission: ${perm.controller}.${action} for author`);
      }
    }
  }
}

function getFileSizeInBytes(filePath) {
  const stats = fs.statSync(filePath);
  const fileSizeInBytes = stats['size'];
  return fileSizeInBytes;
}

function getFileData(fileName) {
  const filePath = path.join('data', 'uploads', fileName);
  // Parse the file metadata
  const size = getFileSizeInBytes(filePath);
  const ext = fileName.split('.').pop();
  const mimeType = mime.lookup(ext || '') || '';

  return {
    filepath: filePath,
    originalFileName: fileName,
    size,
    mimetype: mimeType,
  };
}

async function uploadFile(file, name) {
  return strapi
    .plugin('upload')
    .service('upload')
    .upload({
      files: file,
      data: {
        fileInfo: {
          alternativeText: `An image uploaded to Strapi called ${name}`,
          caption: name,
          name,
        },
      },
    });
}

// Create an entry and attach files if there are any
async function createEntry({ model, entry }) {
  try {
    // Actually create the entry in Strapi
    await strapi.documents(`api::${model}.${model}`).create({
      data: entry,
    });
  } catch (error) {
    console.error({ model, entry, error });
  }
}

async function checkFileExistsBeforeUpload(files) {
  const existingFiles = [];
  const uploadedFiles = [];
  const filesCopy = [...files];

  for (const fileName of filesCopy) {
    // Check if the file already exists in Strapi
    const fileWhereName = await strapi.query('plugin::upload.file').findOne({
      where: {
        name: fileName.replace(/\..*$/, ''),
      },
    });

    if (fileWhereName) {
      // File exists, don't upload it
      existingFiles.push(fileWhereName);
    } else {
      // File doesn't exist, upload it
      const fileData = getFileData(fileName);
      const fileNameNoExtension = fileName.split('.').shift();
      const [file] = await uploadFile(fileData, fileNameNoExtension);
      uploadedFiles.push(file);
    }
  }
  const allFiles = [...existingFiles, ...uploadedFiles];
  // If only one file then return only that file
  return allFiles.length === 1 ? allFiles[0] : allFiles;
}

async function updateBlocks(blocks) {
  const updatedBlocks = [];
  for (const block of blocks) {
    if (block.__component === 'shared.media') {
      const uploadedFiles = await checkFileExistsBeforeUpload([block.file]);
      // Copy the block to not mutate directly
      const blockCopy = { ...block };
      // Replace the file name on the block with the actual file
      blockCopy.file = uploadedFiles;
      updatedBlocks.push(blockCopy);
    } else if (block.__component === 'shared.slider') {
      // Get files already uploaded to Strapi or upload new files
      const existingAndUploadedFiles = await checkFileExistsBeforeUpload(block.files);
      // Copy the block to not mutate directly
      const blockCopy = { ...block };
      // Replace the file names on the block with the actual files
      blockCopy.files = existingAndUploadedFiles;
      // Push the updated block
      updatedBlocks.push(blockCopy);
    } else {
      // Just push the block as is
      updatedBlocks.push(block);
    }
  }

  return updatedBlocks;
}

async function importArticles() {
  const author = await strapi.query('api::author.author').findOne();

  for (const article of articles) {
    const cover = await checkFileExistsBeforeUpload([`${article.slug}.jpg`]);
    const updatedBlocks = await updateBlocks(article.blocks);

    await createEntry({
      model: 'article',
      entry: {
        ...article,
        cover,
        blocks: updatedBlocks,
        author: author ? author.id : null,
        // Make sure it's not a draft
        publishedAt: Date.now(),
      },
    });
  }
}

async function importGlobal() {
  const favicon = await checkFileExistsBeforeUpload(['favicon.png']);
  const shareImage = await checkFileExistsBeforeUpload(['default-image.png']);
  return createEntry({
    model: 'global',
    entry: {
      ...global,
      favicon,
      // Make sure it's not a draft
      publishedAt: Date.now(),
      defaultSeo: {
        ...global.defaultSeo,
        shareImage,
      },
    },
  });
}

async function importAbout() {
  const updatedBlocks = await updateBlocks(about.blocks);

  await createEntry({
    model: 'about',
    entry: {
      ...about,
      blocks: updatedBlocks,
      // Make sure it's not a draft
      publishedAt: Date.now(),
    },
  });
}

async function importCategories() {
  for (const category of categories) {
    await createEntry({ model: 'category', entry: category });
  }
}

async function importAuthors() {
  for (const author of authors) {
    const avatar = await checkFileExistsBeforeUpload([author.avatar]);

    await createEntry({
      model: 'author',
      entry: {
        ...author,
        avatar,
      },
    });
  }
}

async function importSeedData() {
  // Allow read of application content types
  await setPublicPermissions({
    article: ['find', 'findOne'],
    category: ['find', 'findOne'],
    author: ['find', 'findOne'],
    global: ['find', 'findOne'],
    about: ['find', 'findOne'],
  });

  // Create all entries
  await importCategories();
  await importAuthors();
  await importArticles();
  await importGlobal();
  await importAbout();
  await createAuthorRole();
  await setAuthorPermissions();
  await setAuthenticatedPermissions();
  await createAdminRole();
  await setAdminPermissions();
}

async function createAuthorRole() {
  const existingRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'author' },
  });

  if (!existingRole) {
    await strapi.query('plugin::users-permissions.role').create({
      data: {
        name: 'Autor',
        type: 'author',
        description: 'Pode criar, listar, editar e apagar rascunhos de seus próprios artigos, anexos e tags conforme regras.',
      },
    });
    console.log('Created "Autor" role.');
  }
}

async function createAdminRole() {
  const existingRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'admin' },
  });

  if (!existingRole) {
    await strapi.query('plugin::users-permissions.role').create({
      data: {
        name: 'Admin',
        type: 'admin',
        description: 'Pode fazer qualquer coisa com todos os content-types.',
      },
    });
    console.log('Created "Admin" role.');
  }
}

async function setAdminPermissions() {
  const adminRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'admin' },
  });

  if (!adminRole) {
    console.log('Admin role not found. Skipping permissions.');
    return;
  }

  // Lista de todos os controllers principais do seu projeto
  const controllers = [
    'article',
    'category',
    'author',
    'global',
    'about',
    'anexo',
    'tag',
    // Adicione outros content-types se necessário
  ];

  // Lista de todas as ações possíveis
  const actions = [
    'create',
    'find',
    'findOne',
    'update',
    'delete',
    'publish',
    // Adicione outras ações se necessário
  ];

  for (const controller of controllers) {
    for (const action of actions) {
      const permission = await strapi.query('plugin::users-permissions.permission').findOne({
        where: {
          action: `api::${controller}.${controller}.${action}`,
          role: adminRole.id,
        },
      });
      if (!permission) {
        await strapi.query('plugin::users-permissions.permission').create({
          data: {
            action: `api::${controller}.${controller}.${action}`,
            role: adminRole.id,
          },
        });
        console.log(`Created permission: ${controller}.${action} for admin`);
      }
    }
  }
}

async function main() {
  const { createStrapi, compileStrapi } = require('@strapi/strapi');

  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();

  app.log.level = 'error';

  await seedExampleApp();
  await app.destroy();

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});