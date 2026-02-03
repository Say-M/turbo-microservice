import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createPermissionSchema,
  updatePermissionSchema,
  listPermissionQuerySchema,
  permissionIdSchema,
} from "@/schemas/permission";
import {
  createPermissionService,
  listPermissionsService,
  getPermissionByIdService,
  updatePermissionService,
  deletePermissionService,
} from "@/services/permission";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";
import { turfIdSchema } from "@/schemas/turf";

const route = app.basePath("/api/permission");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "permission", action: "create" }),
  describeRoute({
    tags: ["Permission"],
    summary: "Create permission",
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
  validator("json", createPermissionSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const json = c.req.valid("json");
    const response = await createPermissionService(turfId, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "permission", action: "read" }),
  describeRoute({
    tags: ["Permission"],
    summary: "List permissions",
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
  validator("query", listPermissionQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listPermissionsService(query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:permissionId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "permission", action: "read" }),
  describeRoute({
    tags: ["Permission"],
    summary: "Get permission by id",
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
  validator("param", permissionIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { permissionId: id } = c.req.valid("param");
    const response = await getPermissionByIdService(turfId, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:permissionId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "permission", action: "update" }),
  describeRoute({
    tags: ["Permission"],
    summary: "Update permission",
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
  validator("param", permissionIdSchema),
  validator("json", updatePermissionSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { permissionId: id } = c.req.valid("param");
    const json = c.req.valid("json");
    const response = await updatePermissionService(turfId, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:permissionId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "permission", action: "delete" }),
  describeRoute({
    tags: ["Permission"],
    summary: "Delete permission",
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
  validator("query", turfIdSchema),
  validator("param", permissionIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { permissionId: id } = c.req.valid("param");
    const response = await deletePermissionService(turfId, id);
    return c.json(response, response.status);
  },
);

export default route;
