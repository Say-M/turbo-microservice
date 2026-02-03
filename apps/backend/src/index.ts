import app from "./app";
import { describeRoute, resolver } from "hono-openapi";
import { responseSchema } from "@repo/common/schemas/response";
import authRoutes from "./routes/auth";
import turfRoutes from "./routes/turf";
import categoryRoutes from "./routes/category";
import groundRoutes from "./routes/ground";
import sportRoutes from "./routes/sport";
import stuffRoutes from "./routes/stuff";
import incomeRoutes from "./routes/income";
import expenseRoutes from "./routes/expense";
import connectDB from "@repo/common/db/mongo";

await connectDB();

app.get(
  "/health",
  describeRoute({
    tags: ["Health"],
    summary: "Health check",
    description: "Check if the server is running",
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: resolver(
              responseSchema.pick({
                status: true,
                message: true,
                timestamp: true,
              }),
            ),
          },
        },
      },
    },
  }),
  (c) => {
    return c.json(
      { status: 200, message: "OK", timestamp: new Date().toISOString() },
      200,
    );
  },
);

app.route("/", authRoutes);
app.route("/", turfRoutes);
app.route("/", categoryRoutes);
app.route("/", groundRoutes);
app.route("/", sportRoutes);
app.route("/", stuffRoutes);
app.route("/", incomeRoutes);
app.route("/", expenseRoutes);

const port = process.env.PORT || 9000;

export default {
  port,
  fetch: app.fetch,
};
