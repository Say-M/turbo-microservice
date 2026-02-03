import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createExpenseSchema,
  updateExpenseSchema,
  listExpenseQuerySchema,
  expenseIdSchema,
} from "@/schemas/expense";
import {
  createExpenseService,
  listExpenseService,
  getExpenseByIdService,
  updateExpenseService,
  deleteExpenseService,
} from "@/services/expense";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";
import { turfIdSchema } from "@/schemas/turf";

const route = app.basePath("/api/expense");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "expense", action: "create" }),
  describeRoute({
    tags: ["Expense"],
    summary: "Create expense",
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
  validator("json", createExpenseSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const json = c.req.valid("json");
    const response = await createExpenseService(turfId, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "expense", action: "read" }),
  describeRoute({
    tags: ["Expense"],
    summary: "List expenses",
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
  validator("query", listExpenseQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listExpenseService(query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:expenseId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "expense", action: "read" }),
  describeRoute({
    tags: ["Expense"],
    summary: "Get expense by id",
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
  validator("param", expenseIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { expenseId: id } = c.req.valid("param");
    const response = await getExpenseByIdService(turfId, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:expenseId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "expense", action: "update" }),
  describeRoute({
    tags: ["Expense"],
    summary: "Update expense",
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
  validator("param", expenseIdSchema),
  validator("json", updateExpenseSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { expenseId: id } = c.req.valid("param");
    const json = c.req.valid("json");
    const response = await updateExpenseService(turfId, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:expenseId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "expense", action: "delete" }),
  describeRoute({
    tags: ["Expense"],
    summary: "Delete expense",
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
  validator("param", expenseIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { expenseId: id } = c.req.valid("param");
    const response = await deleteExpenseService(turfId, id);
    return c.json(response, response.status);
  },
);

export default route;
