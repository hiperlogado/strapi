import slugify from 'slugify';

export default {
  beforeCreate: async (event) => {
    const { data } = event.params;
    if (data.title) {
      data.slug = slugify(data.title, { lower: true, strict: true });
    }
  },
  beforeUpdate: async (event) => {
    const { data } = event.params;
    if (data.title) {
      data.slug = slugify(data.title, { lower: true, strict: true });
    }
  },
};