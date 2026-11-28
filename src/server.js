// Punto de arranque.
// Primero se carga la configuración: si falta una variable crítica, env.config.js lanza
// un error descriptivo. 
let config;
try {
  ({ default: config } = await import('./config/index.js'));
} catch (error) {
  console.error('\n❌ ShipNow no pudo iniciar:');
  console.error(`   ${error.message}\n`);
  process.exit(1);
}

// Recién con la configuración validada se cargan la base de datos y la app.
const { connectDB } = await import('./config/database.config.js');
const { default: app } = await import('./app.js');

await connectDB();

app.listen(config.port, () => {
  console.log(`🚀 ShipNow escuchando en http://localhost:${config.port} [${config.nodeEnv}]`);
});