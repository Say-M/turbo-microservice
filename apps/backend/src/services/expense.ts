import { QueryFilter, Types } from "mongoose";
import { Expense } from "@/models/expense";
import { ResponseType } from "@repo/common/schemas/response";
import { HTTPException } from "hono/http-exception";
import {
  CreateExpenseSchemaType,
  UpdateExpenseSchemaType,
  ListExpenseQuerySchemaType,
} from "@/schemas/expense";

export const createExpenseService = async (
  turfId: string,
  json: CreateExpenseSchemaType,
): Promise<ResponseType> => {
  const { stuffId, ...data } = json;

  const created = await Expense.create({
    turf: turfId,
    ...data,
    stuff: stuffId,
  });

  return {
    status: 201,
    message: "Expense created successfully",
    timestamp: new Date().toISOString(),
    data: { expense: created.toObject() },
  };
};

export const listExpenseService = async (
  query: ListExpenseQuerySchemaType,
): Promise<ResponseType> => {
  const filter: QueryFilter<Expense> = {
    turf: query.turfId,
  };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Expense.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const expenses = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && expenses.length > 0
      ? expenses?.[expenses.length - 1]?._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Expenses fetched successfully",
    timestamp: new Date().toISOString(),
    data: { expenses },
    pagination: { limit: query.limit, nextCursor, hasMore },
  };
};

export const getExpenseByIdService = async (
  turfId: string,
  expenseId: string,
): Promise<ResponseType> => {
  const expense = await Expense.findOne({
    _id: expenseId,
    turf: turfId,
  }).lean();
  if (!expense) throw new HTTPException(404, { message: "Expense not found" });

  return {
    status: 200,
    message: "Expense fetched successfully",
    timestamp: new Date().toISOString(),
    data: { expense },
  };
};

export const updateExpenseService = async (
  turfId: string,
  expenseId: string,
  json: UpdateExpenseSchemaType,
): Promise<ResponseType> => {
  const expense = await Expense.findOneAndUpdate(
    { _id: expenseId, turf: turfId },
    json,
    { new: true },
  ).lean();
  if (!expense) throw new HTTPException(404, { message: "Expense not found" });

  return {
    status: 200,
    message: "Expense updated successfully",
    timestamp: new Date().toISOString(),
    data: { expense },
  };
};

export const deleteExpenseService = async (
  turfId: string,
  expenseId: string,
): Promise<ResponseType> => {
  const expense = await Expense.findOne({
    _id: expenseId,
    turf: turfId,
  }).lean();
  if (!expense) throw new HTTPException(404, { message: "Expense not found" });

  // Check if expense is older than 7 days
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  if (expense.createdAt && new Date(expense.createdAt) < sevenDaysAgo) {
    throw new HTTPException(400, {
      message: "Cannot delete expense older than 7 days",
    });
  }

  await Expense.findOneAndDelete({
    _id: expenseId,
    turf: turfId,
  });

  return {
    status: 200,
    message: "Expense deleted successfully",
    timestamp: new Date().toISOString(),
  };
};
