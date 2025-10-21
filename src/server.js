const app = require('./app');
const { initStore } = require('./store');

const PORT = process.env.PORT || 3000;

initStore();

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
