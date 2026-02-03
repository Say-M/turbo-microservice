import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createTurfSchema,
  updateTurfSchema,
  listTurfQuerySchema,
} from "@/schemas/turf";
import {
  createTurfService,
  listTurfsService,
  getTurfByIdService,
  updateTurfService,
  deleteOrRestoreTurfService,
} from "@/services/turf";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";

const route = app.basePath("/api/turf");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  describeRoute({
    tags: ["Turf"],
    summary: "Create turf",
    description: "Create a new turf",
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: resolver(
              responseSchema.pick({
                status: true,
                message: true,
                timestamp: true,
                data: true,
              }),
            ),
          },
        },
      },
    },
  }),
  validator("json", createTurfSchema),
  async (c) => {
    const json = c.req.valid("json");
    const response = await createTurfService(c, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  roleGuard({ allowedRoles: -1 }),
  describeRoute({
    tags: ["Turf"],
    summary: "List turfs",
    description: "List turfs for the current user",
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
                data: true,
                pagination: true,
              }),
            ),
          },
        },
      },
    },
  }),
  validator("query", listTurfQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listTurfsService(c, query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:turfId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "turf", action: "read" }),
  describeRoute({
    tags: ["Turf"],
    summary: "Get turf by id",
    description: "Get a single turf by id",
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
                data: true,
              }),
            ),
          },
        },
      },
    },
  }),
  async (c) => {
    const id = c.req.param("turfId");
    const response = await getTurfByIdService(c, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:turfId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "turf", action: "update" }),
  describeRoute({
    tags: ["Turf"],
    summary: "Update turf",
    description: "Update a turf by id",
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
                data: true,
              }),
            ),
          },
        },
      },
    },
  }),
  validator("json", updateTurfSchema),
  async (c) => {
    const id = c.req.param("turfId");
    const json = c.req.valid("json");
    const response = await updateTurfService(c, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:turfId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "turf", action: "delete" }),
  describeRoute({
    tags: ["Turf"],
    summary: "Delete or restore turf",
    description: "Delete or restore a turf by id",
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
                data: true,
              }),
            ),
          },
        },
      },
    },
  }),
  async (c) => {
    const id = c.req.param("turfId");
    const response = await deleteOrRestoreTurfService(c, id);
    return c.json(response, response.status);
  },
);

export default route;
