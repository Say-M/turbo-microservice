import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createCategorySchema,
  updateCategorySchema,
  listCategoryQuerySchema,
  categoryIdSchema,
} from "@/schemas/category";
import {
  createCategoryService,
  listCategoriesService,
  getCategoryByIdService,
  updateCategoryService,
  deleteCategoryService,
} from "@/services/category";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";
import { turfIdSchema } from "@/schemas/turf";

const route = app.basePath("/api/category");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "category", action: "create" }),
  describeRoute({
    tags: ["Category"],
    summary: "Create category",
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
  validator("json", createCategorySchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const json = c.req.valid("json");
    const response = await createCategoryService(turfId, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  describeRoute({
    tags: ["Category"],
    summary: "List categories",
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
  validator("query", listCategoryQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listCategoriesService(query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:categoryId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "category", action: "read" }),
  describeRoute({
    tags: ["Category"],
    summary: "Get category by id",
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
  validator("param", categoryIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { categoryId: id } = c.req.valid("param");
    const response = await getCategoryByIdService(turfId, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:categoryId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "category", action: "update" }),
  describeRoute({
    tags: ["Category"],
    summary: "Update category",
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
  validator("param", categoryIdSchema),
  validator("json", updateCategorySchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { categoryId: id } = c.req.valid("param");
    const json = c.req.valid("json");
    const response = await updateCategoryService(turfId, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:categoryId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "category", action: "delete" }),
  describeRoute({
    tags: ["Category"],
    summary: "Delete category",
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
  validator("param", categoryIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { categoryId: id } = c.req.valid("param");
    const response = await deleteCategoryService(turfId, id);
    return c.json(response, response.status);
  },
);

export default route;
