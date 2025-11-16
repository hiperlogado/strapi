module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    console.log("Usuário logado:", ctx.state.user?.role);
    await next();
  };
};