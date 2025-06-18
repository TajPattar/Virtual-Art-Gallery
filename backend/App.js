import DBServer from "./DBServer";

async function startServer() {
  const server = new DBServer(3001);
  await server.start();
}

startServer();
