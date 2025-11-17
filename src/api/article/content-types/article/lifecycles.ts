export default {
  beforeCreate(event) {
    const { data } = event.params;
    if (data.publishedAt === undefined) {
      data.publishedAt = null;
    }
  },
};