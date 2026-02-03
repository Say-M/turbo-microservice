import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createSportSchema,
  updateSportSchema,
  listSportQuerySchema,
  sportIdSchema,
} from "@/schemas/sport";
import {
  createSportService,
  listSportsService,
  getSportByIdService,
  updateSportService,
  deleteSportService,
} from "@/services/sport";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";
import { turfIdSchema } from "@/schemas/turf";

const route = app.basePath("/api/sport");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "sport", action: "create" }),
  describeRoute({
    tags: ["Sport"],
    summary: "Create sport",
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
  validator("json", createSportSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const json = c.req.valid("json");
    const response = await createSportService(turfId, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "sport", action: "read" }),
  describeRoute({
    tags: ["Sport"],
    summary: "List sports",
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
  validator("query", listSportQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listSportsService(query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:sportId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "sport", action: "read" }),
  describeRoute({
    tags: ["Sport"],
    summary: "Get sport by id",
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
  validator("param", sportIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { sportId: id } = c.req.valid("param");
    const response = await getSportByIdService(turfId, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:sportId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "sport", action: "update" }),
  describeRoute({
    tags: ["Sport"],
    summary: "Update sport",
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
  validator("param", sportIdSchema),
  validator("json", updateSportSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { sportId: id } = c.req.valid("param");
    const json = c.req.valid("json");
    const response = await updateSportService(turfId, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:sportId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "sport", action: "delete" }),
  describeRoute({
    tags: ["Sport"],
    summary: "Delete sport",
    description: "Delete a sport and all associated slots",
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
  validator("param", sportIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { sportId: id } = c.req.valid("param");
    const response = await deleteSportService(turfId, id);
    return c.json(response, response.status);
  },
);

export default route;
