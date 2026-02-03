import { QueryFilter, Types } from "mongoose";
import { Ground } from "@/models/ground";
import { Permission } from "@/models/permission";
import { ResponseType } from "@repo/common/schemas/response";
import { Context } from "hono";
import { AppBindings } from "@/app";
import { HTTPException } from "hono/http-exception";
import {
  CreateGroundSchemaType,
  UpdateGroundSchemaType,
  ListGroundQuerySchemaType,
} from "@/schemas/ground";

export const createGroundService = async (
  turfId: string,
  json: CreateGroundSchemaType,
): Promise<ResponseType> => {
  const created = await Ground.create({
    turf: turfId,
    ...json,
  });

  return {
    status: 201,
    message: "Ground created successfully",
    timestamp: new Date().toISOString(),
    data: { ground: created.toObject() },
  };
};

export const listGroundsService = async (
  query: ListGroundQuerySchemaType,
): Promise<ResponseType> => {
  const filter: QueryFilter<Ground> = {
    turf: query.turfId,
  };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Ground.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const grounds = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && grounds.length > 0
      ? grounds?.[grounds.length - 1]?._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Grounds fetched successfully",
    timestamp: new Date().toISOString(),
    data: { grounds },
    pagination: { limit: query.limit, nextCursor, hasMore },
  };
};

export const getGroundByIdService = async (
  turfId: string,
  groundId: string,
): Promise<ResponseType> => {
  const ground = await Ground.findOne({ _id: groundId, turf: turfId }).lean();
  if (!ground) throw new HTTPException(404, { message: "Ground not found" });

  return {
    status: 200,
    message: "Ground fetched successfully",
    timestamp: new Date().toISOString(),
    data: { ground },
  };
};

export const updateGroundService = async (
  turfId: string,
  groundId: string,
  json: UpdateGroundSchemaType,
): Promise<ResponseType> => {
  const ground = await Ground.findOneAndUpdate(
    { _id: groundId, turf: turfId },
    json,
    { new: true },
  ).lean();
  if (!ground) throw new HTTPException(404, { message: "Ground not found" });

  return {
    status: 200,
    message: "Ground updated successfully",
    timestamp: new Date().toISOString(),
    data: { ground },
  };
};

export const deleteGroundService = async (
  turfId: string,
  groundId: string,
): Promise<ResponseType> => {
  const ground = await Ground.findOneAndDelete({
    _id: groundId,
    turf: turfId,
  }).lean();
  if (!ground) throw new HTTPException(404, { message: "Ground not found" });

  return {
    status: 200,
    message: "Ground deleted successfully",
    timestamp: new Date().toISOString(),
    data: { ground },
  };
};
