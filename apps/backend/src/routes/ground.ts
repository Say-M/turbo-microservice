import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createGroundSchema,
  updateGroundSchema,
  listGroundQuerySchema,
  groundIdSchema,
} from "@/schemas/ground";
import {
  createGroundService,
  listGroundsService,
  getGroundByIdService,
  updateGroundService,
  deleteGroundService,
} from "@/services/ground";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";
import { turfIdSchema } from "@/schemas/turf";

const route = app.basePath("/api/ground");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "ground", action: "create" }),
  describeRoute({
    tags: ["Ground"],
    summary: "Create ground",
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
  validator("json", createGroundSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const json = c.req.valid("json");
    const response = await createGroundService(turfId, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "ground", action: "read" }),
  describeRoute({
    tags: ["Ground"],
    summary: "List grounds",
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
  validator("query", listGroundQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listGroundsService(query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:groundId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "ground", action: "read" }),
  describeRoute({
    tags: ["Ground"],
    summary: "Get ground by id",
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
  validator("param", groundIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { groundId: id } = c.req.valid("param");
    const response = await getGroundByIdService(turfId, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:groundId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "ground", action: "update" }),
  describeRoute({
    tags: ["Ground"],
    summary: "Update ground",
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
  validator("param", groundIdSchema),
  validator("json", updateGroundSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { groundId: id } = c.req.valid("param");
    const json = c.req.valid("json");
    const response = await updateGroundService(turfId, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:groundId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "ground", action: "delete" }),
  describeRoute({
    tags: ["Ground"],
    summary: "Toggle ground status",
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
  validator("param", groundIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { groundId: id } = c.req.valid("param");
    const response = await deleteGroundService(turfId, id);
    return c.json(response, response.status);
  },
);

export default route;
