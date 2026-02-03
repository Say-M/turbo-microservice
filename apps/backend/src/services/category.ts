import { QueryFilter, Types } from "mongoose";
import { Category } from "@/models/category";
import { Permission } from "@/models/permission";
import { ResponseType } from "@repo/common/schemas/response";
import { Context } from "hono";
import { AppBindings } from "@/app";
import { HTTPException } from "hono/http-exception";
import {
  CreateCategorySchemaType,
  UpdateCategorySchemaType,
  ListCategoryQuerySchemaType,
} from "@/schemas/category";

export const createCategoryService = async (
  turfId: string,
  json: CreateCategorySchemaType,
): Promise<ResponseType> => {
  const created = await Category.create({
    turf: turfId,
    name: json.name,
    status: json.status,
  });
  return {
    status: 201,
    message: "Category created successfully",
    timestamp: new Date().toISOString(),
    data: { category: created.toObject() },
  };
};

export const listCategoriesService = async (
  query: ListCategoryQuerySchemaType,
): Promise<ResponseType> => {
  const filter: QueryFilter<Category> = {
    turf: query.turfId,
  };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Category.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const categories = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && categories.length > 0
      ? categories?.[categories.length - 1]?._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Categories fetched successfully",
    timestamp: new Date().toISOString(),
    data: { categories },
    pagination: { limit: query.limit, nextCursor, hasMore },
  };
};

export const getCategoryByIdService = async (
  turfId: string,
  categoryId: string,
): Promise<ResponseType> => {
  const category = await Category.findOne({
    _id: categoryId,
    turf: turfId,
  }).lean();
  if (!category)
    throw new HTTPException(404, { message: "Category not found" });

  return {
    status: 200,
    message: "Category fetched successfully",
    timestamp: new Date().toISOString(),
    data: { category },
  };
};

export const updateCategoryService = async (
  turfId: string,
  categoryId: string,
  json: UpdateCategorySchemaType,
): Promise<ResponseType> => {
  const category = await Category.findOneAndUpdate(
    { _id: categoryId, turf: turfId },
    json,
    { new: true },
  ).lean();
  if (!category)
    throw new HTTPException(404, { message: "Category not found" });

  return {
    status: 200,
    message: "Category updated successfully",
    timestamp: new Date().toISOString(),
    data: { category },
  };
};

export const deleteCategoryService = async (
  turfId: string,
  categoryId: string,
): Promise<ResponseType> => {
  const category = await Category.findOneAndDelete({
    _id: categoryId,
    turf: turfId,
  }).lean();
  if (!category)
    throw new HTTPException(404, { message: "Category not found" });

  return {
    status: 200,
    message: "Category deleted successfully",
    timestamp: new Date().toISOString(),
    data: { category },
  };
};
