import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes";
import { env } from "./config/env";

const app = express();

app.use(helmet());

app.use(cors({
  origin: env.FRONTEND_URL
}));

app.use(express.json({
  limit: "32kb"
}));

app.use("/api/v1", routes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: "NOT_FOUND"
  });
});

export default app;
