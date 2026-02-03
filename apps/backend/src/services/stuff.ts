import { QueryFilter, Types } from "mongoose";
import { Stuff } from "@/models/stuff";
import { Permission } from "@/models/permission";
import { ResponseType } from "@repo/common/schemas/response";
import { HTTPException } from "hono/http-exception";
import {
  CreateStuffSchemaType,
  UpdateStuffSchemaType,
  ListStuffQuerySchemaType,
} from "@/schemas/stuff";

export const createStuffService = async (
  turfId: string,
  json: CreateStuffSchemaType,
): Promise<ResponseType> => {
  // Check if mobile already exists
  const existingMobile = await Stuff.findOne({ mobile: json.mobile });
  if (existingMobile) {
    throw new HTTPException(400, { message: "Mobile number already exists" });
  }

  // Check if email exists (if provided)
  if (json.email) {
    const existingEmail = await Stuff.findOne({ email: json.email });
    if (existingEmail) {
      throw new HTTPException(400, { message: "Email already exists" });
    }
  }

  const created = await Stuff.create({
    turf: turfId,
    ...json,
  });

  return {
    status: 201,
    message: "Staff created successfully",
    timestamp: new Date().toISOString(),
    data: { stuff: created.toObject() },
  };
};

export const listStuffService = async (
  query: ListStuffQuerySchemaType,
): Promise<ResponseType> => {
  const filter: QueryFilter<Stuff> = {
    turf: query.turfId,
  };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Stuff.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const stuff = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && stuff.length > 0
      ? stuff?.[stuff.length - 1]?._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Staff fetched successfully",
    timestamp: new Date().toISOString(),
    data: { stuff },
    pagination: { limit: query.limit, nextCursor, hasMore },
  };
};

export const getStuffByIdService = async (
  turfId: string,
  stuffId: string,
): Promise<ResponseType> => {
  const stuff = await Stuff.findOne({ _id: stuffId, turf: turfId }).lean();
  if (!stuff) throw new HTTPException(404, { message: "Staff not found" });

  return {
    status: 200,
    message: "Staff fetched successfully",
    timestamp: new Date().toISOString(),
    data: { stuff },
  };
};

export const updateStuffService = async (
  turfId: string,
  stuffId: string,
  json: UpdateStuffSchemaType,
): Promise<ResponseType> => {
  // Check if new mobile is unique (if being updated)
  if (json.mobile) {
    const existingMobile = await Stuff.findOne({
      mobile: json.mobile,
      _id: { $ne: stuffId },
    });
    if (existingMobile) {
      throw new HTTPException(400, { message: "Mobile number already exists" });
    }
  }

  // Check if new email is unique (if being updated)
  if (json.email) {
    const existingEmail = await Stuff.findOne({
      email: json.email,
      _id: { $ne: stuffId },
    });
    if (existingEmail) {
      throw new HTTPException(400, { message: "Email already exists" });
    }
  }

  const stuff = await Stuff.findOneAndUpdate(
    { _id: stuffId, turf: turfId },
    json,
    { new: true },
  ).lean();
  if (!stuff) throw new HTTPException(404, { message: "Staff not found" });

  return {
    status: 200,
    message: "Staff updated successfully",
    timestamp: new Date().toISOString(),
    data: { stuff },
  };
};

export const deleteStuffService = async (
  turfId: string,
  stuffId: string,
): Promise<ResponseType> => {
  const stuff = await Stuff.findOneAndDelete({
    _id: stuffId,
    turf: turfId,
  }).lean();
  if (!stuff) throw new HTTPException(404, { message: "Staff not found" });

  return {
    status: 200,
    message: `Staff ${stuff.status ? "enabled" : "disabled"} successfully`,
    timestamp: new Date().toISOString(),
    data: { stuff },
  };
};
