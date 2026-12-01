// cargo la config con import dinamico para poder atrapar el error si falta alguna variable
let config;
try {
  ({ default: config } = await import('./config/env.config.js'));
} catch (error) {
  console.error('\n❌ ShipNow no pudo iniciar:');
  console.error(`   ${error.message}\n`);
  process.exit(1);
}

const { connectDB } = await import('./config/database.config.js');
const { default: app } = await import('./app.js');

await connectDB();

app.listen(config.port, () => {
  console.log(`🚀 ShipNow escuchando en http://localhost:${config.port} [${config.nodeEnv}]`);
});
