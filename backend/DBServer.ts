// Note (Alex): besides Sean's original code, I based this off my CPSC 310 project,
// as well as Stephanie Mah's demo of Express.js here:
// https://github.com/svmah/cs455-express-demo
import express from "express";
import cors from "cors";
import http from "http";
import { Express, Router } from "express-serve-static-core";
import mongoose from "mongoose";

require("dotenv").config();

const DB_URI = process.env.MONGO_ENV === 'cloud'
  ? process.env.CLOUD_MONGO_URI
  : process.env.LOCAL_MONGO_URI;

export default class DBServer {
  private readonly port: number;
  private app: Express;
  private router: Router;
  private dbServer: http.Server<typeof http.IncomingMessage, typeof http.ServerResponse>;

  constructor(port: number) {
    this.port = port;
    this.app = express();
    this.app.use(cors());
    this.app.use(express.json());
    this.app.set("port", port);

    this.router = express.Router();
    this.registerAPIs();
  }

  public async start() {
    console.info("Starting server");

    if (DB_URI) {
      try {
        await mongoose.connect(DB_URI);
      } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
      }
    } else {
      console.error("Invalid DB URI.");
      process.exit(1);
    }

    console.info(`Listening on port ${this.port}`);
    this.dbServer = http.createServer(this.app);
    this.dbServer.listen(this.port);
  }

  public registerAPIs() {
    // TODO: this.router.method("/api_path", (req, res) => func)
    this.router.post("/", (_req, res) => {
      res.status(501).send({ "message": "Not implemented." });
    });
  }

  public getPort(): number {
    return this.port;
  }
}
