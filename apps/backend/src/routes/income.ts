import app from "../app";
import { describeRoute, resolver, validator } from "hono-openapi";
import {
  createIncomeSchema,
  updateIncomeSchema,
  listIncomeQuerySchema,
  incomeIdSchema,
} from "@/schemas/income";
import {
  createIncomeService,
  listIncomeService,
  getIncomeByIdService,
  updateIncomeService,
  deleteIncomeService,
} from "@/services/income";
import { responseSchema } from "@repo/common/schemas/response";
import { roleGuard } from "@/middlewares/auth-guard";
import { permissionGuard } from "@/middlewares/permission-guard";
import { turfIdSchema } from "@/schemas/turf";

const route = app.basePath("/api/income");

route.post(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "income", action: "create" }),
  describeRoute({
    tags: ["Income"],
    summary: "Create income",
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
  validator("json", createIncomeSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const json = c.req.valid("json");
    const response = await createIncomeService(turfId, json);
    return c.json(response, response.status);
  },
);

route.get(
  "/",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "income", action: "read" }),
  describeRoute({
    tags: ["Income"],
    summary: "List incomes",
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
  validator("query", listIncomeQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const response = await listIncomeService(query);
    return c.json(response, response.status);
  },
);

route.get(
  "/:incomeId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "income", action: "read" }),
  describeRoute({
    tags: ["Income"],
    summary: "Get income by id",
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
  validator("param", incomeIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { incomeId: id } = c.req.valid("param");
    const response = await getIncomeByIdService(turfId, id);
    return c.json(response, response.status);
  },
);

route.patch(
  "/:incomeId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "income", action: "update" }),
  describeRoute({
    tags: ["Income"],
    summary: "Update income",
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
  validator("param", incomeIdSchema),
  validator("json", updateIncomeSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { incomeId: id } = c.req.valid("param");
    const json = c.req.valid("json");
    const response = await updateIncomeService(turfId, id, json);
    return c.json(response, response.status);
  },
);

route.delete(
  "/:incomeId",
  roleGuard({ allowedRoles: -1 }),
  permissionGuard({ moduleName: "income", action: "delete" }),
  describeRoute({
    tags: ["Income"],
    summary: "Delete income",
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
  validator("param", incomeIdSchema),
  async (c) => {
    const { turfId } = c.req.valid("query");
    const { incomeId: id } = c.req.valid("param");
    const response = await deleteIncomeService(turfId, id);
    return c.json(response, response.status);
  },
);

export default route;
