export default {
  beforeCreate(event) {
    if (typeof event.params.data.publishedAt === 'undefined') {
      event.params.data.publishedAt = null;
    }
  },
};