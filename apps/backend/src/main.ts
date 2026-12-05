import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";
import * as dotenv from "dotenv";
import cors from "cors";

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const origins = (process.env.CORS_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  app.use(cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // allow native clients / server-to-server
      if (origins.length === 0 || origins.includes(origin) || origins.includes("*")) return cb(null, true);
      return cb(null, true); // permissive for platform client; tighten in production if needed
    },
    credentials: true,
  }));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = Number(process.env.PORT || 3000);
  await app.listen(port, "0.0.0.0");
  console.log(`[nexus-og-backend] listening on :${port}`);
}
bootstrap();
