import app from "./app";
import { describeRoute, resolver } from "hono-openapi";
import { responseSchema } from "./schemas/response";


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
              })
            ),
          },
        },
      },
    },
  }),
  (c) => {
    return c.json(
      { status: 200, message: "OK", timestamp: new Date().toISOString() },
      200
    );
  }
);


const port = process.env.PORT || 9000;

export default {
  port,
  fetch: app.fetch,
};
