import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import { authRouter } from "./server/routes/auth";
import { requireAuth } from "./server/middleware/auth";
import { companyRouter } from "./server/routes/company";
import { customersRouter } from "./server/routes/customers";
import { suppliersRouter } from "./server/routes/suppliers";
import { productsRouter } from "./server/routes/products";
import { salesRouter } from "./server/routes/sales";
import { purchaseRouter } from "./server/routes/purchases";
import { accountingRouter } from "./server/routes/accounting";
import { erpRouter } from "./server/routes/erp";
import { settingsRouter } from "./server/routes/settings";
import { quotationsRouter } from "./server/routes/quotations";
import { questionsRouter } from "./server/routes/questions";
import { bankRouter } from "./server/routes/bank";
import { gstRouter } from "./server/routes/gst";
import { cashBookRouter } from "./server/routes/cashbook";
import { unitsRouter } from "./server/routes/units";
import bomRouter from "./server/routes/bom";
import { aiRouter } from "./server/routes/ai";

export async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // API Routes placeholder for Phase 1
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "Mithilanchal Solar ERP", phase: 4 });
  });

  // Public Auth API Routes
  app.use("/api/auth", authRouter);

  // Protected Private ERP API Routes - requires active authenticated session
  app.use("/api/company", requireAuth(), companyRouter);
  app.use("/api/customers", requireAuth(), customersRouter);
  app.use("/api/suppliers", requireAuth(), suppliersRouter);
  app.use("/api/products", requireAuth(), productsRouter);
  app.use("/api/sales", requireAuth(), salesRouter);
  app.use("/api/purchases", requireAuth(), purchaseRouter);
  app.use("/api/accounting", requireAuth(), accountingRouter);
  app.use("/api/bank", requireAuth(), bankRouter);
  app.use("/api/erp", requireAuth(), erpRouter);
  app.use("/api/settings", requireAuth(), settingsRouter);
  app.use("/api/quotations", requireAuth(), quotationsRouter);
  app.use("/api/questions", requireAuth(), questionsRouter);
  app.use("/api/gst", requireAuth(), gstRouter);
  app.use("/api/cashbook", requireAuth(), cashBookRouter);
  app.use("/api/units", requireAuth(), unitsRouter);
  app.use("/api/boms", requireAuth(), bomRouter);
  app.use("/api/ai", requireAuth(), aiRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        watch: {
          ignored: ["**/logs/**", "**/server/data/**", "**/data/**", "**/*.log"],
        },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production (compiled to dist/server.cjs), __dirname points to dist
    const distPath = path.resolve(__dirname);
    console.log(`[INFO] Server: Serving static files from distPath: ${distPath}`);
    
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      const indexPath = path.join(distPath, "index.html");
      res.sendFile(indexPath, (err) => {
        if (err) {
          console.error(`[ERROR] Server: Failed to serve index.html from ${indexPath}:`, err);
          res.status(500).send("Internal Server Error: Frontend assets missing or inaccessible.");
        }
      });
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`ERP Server running on http://0.0.0.0:${PORT}`);
  });

  server.on("error", (err: any) => {
    console.error("ERP Server error:", err);
  });
}

const isMainModule = typeof require !== "undefined" ? require.main === module : true;

if (isMainModule) {
  startServer();
}
