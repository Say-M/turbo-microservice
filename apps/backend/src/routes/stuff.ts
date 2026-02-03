import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createStuffSchema,
  updateStuffSchema,
  listStuffQuerySchema,
  stuffIdSchema,
} from "@/schemas/stuff";
import {
  createStuffService,
  listStuffService,
  getStuffByIdService,
  updateStuffService,
  deleteStuffService,
} from "@/services/stuff";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";
import { turfIdSchema } from "@/schemas/turf";

const route = app.basePath("/api/stuff");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "stuff", action: "create" }),
  describeRoute({
    tags: ["Stuff"],
    summary: "Create staff",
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
  validator("query", turfIdSchema),
  validator("json", createStuffSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const json = c.req.valid("json");
    const response = await createStuffService(turfId, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "stuff", action: "read" }),
  describeRoute({
    tags: ["Stuff"],
    summary: "List staff",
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
  validator("query", listStuffQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listStuffService(query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:stuffId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "stuff", action: "read" }),
  describeRoute({
    tags: ["Stuff"],
    summary: "Get staff by id",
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
  validator("query", turfIdSchema),
  validator("param", stuffIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { stuffId: id } = c.req.valid("param");
    const response = await getStuffByIdService(turfId, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:stuffId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "stuff", action: "update" }),
  describeRoute({
    tags: ["Stuff"],
    summary: "Update staff",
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
  validator("query", turfIdSchema),
  validator("param", stuffIdSchema),
  validator("json", updateStuffSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { stuffId: id } = c.req.valid("param");
    const json = c.req.valid("json");
    const response = await updateStuffService(turfId, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:stuffId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "stuff", action: "delete" }),
  describeRoute({
    tags: ["Stuff"],
    summary: "Delete a stuff",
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
  validator("query", turfIdSchema),
  validator("param", stuffIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { stuffId: id } = c.req.valid("param");
    const response = await deleteStuffService(turfId, id);
    return c.json(response, response.status);
  },
);

export default route;
