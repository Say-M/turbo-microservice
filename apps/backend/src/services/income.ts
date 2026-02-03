import { QueryFilter, Types } from "mongoose";
import { Income } from "@/models/income";
import { ResponseType } from "@repo/common/schemas/response";
import { HTTPException } from "hono/http-exception";
import {
  CreateIncomeSchemaType,
  UpdateIncomeSchemaType,
  ListIncomeQuerySchemaType,
} from "@/schemas/income";

export const createIncomeService = async (
  turfId: string,
  json: CreateIncomeSchemaType,
): Promise<ResponseType> => {
  const { bookingId, ...data } = json;

  const created = await Income.create({
    turf: turfId,
    ...data,
    booking: bookingId,
  });

  return {
    status: 201,
    message: "Income created successfully",
    timestamp: new Date().toISOString(),
    data: { income: created.toObject() },
  };
};

export const listIncomeService = async (
  query: ListIncomeQuerySchemaType,
): Promise<ResponseType> => {
  const filter: QueryFilter<Income> = {
    turf: query.turfId,
  };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Income.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const incomes = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && incomes.length > 0
      ? incomes?.[incomes.length - 1]?._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Incomes fetched successfully",
    timestamp: new Date().toISOString(),
    data: { incomes },
    pagination: { limit: query.limit, nextCursor, hasMore },
  };
};

export const getIncomeByIdService = async (
  turfId: string,
  incomeId: string,
): Promise<ResponseType> => {
  const income = await Income.findOne({ _id: incomeId, turf: turfId }).lean();
  if (!income) throw new HTTPException(404, { message: "Income not found" });

  return {
    status: 200,
    message: "Income fetched successfully",
    timestamp: new Date().toISOString(),
    data: { income },
  };
};

export const updateIncomeService = async (
  turfId: string,
  incomeId: string,
  json: UpdateIncomeSchemaType,
): Promise<ResponseType> => {
  const income = await Income.findOneAndUpdate(
    { _id: incomeId, turf: turfId },
    json,
    { new: true },
  ).lean();
  if (!income) throw new HTTPException(404, { message: "Income not found" });

  return {
    status: 200,
    message: "Income updated successfully",
    timestamp: new Date().toISOString(),
    data: { income },
  };
};

export const deleteIncomeService = async (
  turfId: string,
  incomeId: string,
): Promise<ResponseType> => {
  const income = await Income.findOne({
    _id: incomeId,
    turf: turfId,
  }).lean();
  if (!income) throw new HTTPException(404, { message: "Income not found" });

  // Check if income is older than 7 days
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  if (income.createdAt && new Date(income.createdAt) < sevenDaysAgo) {
    throw new HTTPException(400, {
      message: "Cannot delete income older than 7 days",
    });
  }

  await Income.findOneAndDelete({
    _id: incomeId,
    turf: turfId,
  });

  return {
    status: 200,
    message: "Income deleted successfully",
    timestamp: new Date().toISOString(),
  };
};
