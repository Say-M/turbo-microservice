import mongoose from "mongoose";
import { QueryFilter, Types } from "mongoose";
import { Turf } from "@/models/turf";
import { Permission } from "@/models/permission";
import {
  CreateTurfSchemaType,
  UpdateTurfSchemaType,
  ListTurfQuerySchemaType,
} from "@/schemas/turf";
import { ResponseType } from "@repo/common/schemas/response";
import { Context } from "hono";
import { AppBindings } from "@/app";
import { HTTPException } from "hono/http-exception";

export const createTurfService = async (
  c: Context<AppBindings>,
  json: CreateTurfSchemaType,
): Promise<ResponseType> => {
  const user = c.var.user;
  if (!user) throw new HTTPException(401, { message: "Unauthorized" });

  const existingSubdomain = await Turf.findOne({ subdomain: json.subdomain });
  if (existingSubdomain) {
    throw new HTTPException(400, { message: "Subdomain already taken" });
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const created = await Turf.create(
      [
        {
          user: user._id,
          subdomain: json.subdomain,
          name: json.name,
          email: json.email,
          mobile: json.mobile,
          address: json.address,
          facilities: json.facilities ?? [],
          mapLink: json.mapLink,
          socials: json.socials ?? {},
          customDomain: json.customDomain ?? null,
        },
      ],
      { session },
    );
    const turf = created[0];
    if (!turf)
      throw new HTTPException(500, { message: "Failed to create turf" });

    await Permission.create(
      [
        {
          user: user._id,
          turf: turf._id,
          name: user.name,
          role: "Owner",
        },
      ],
      { session },
    );

    await session.commitTransaction();
    const doc = turf.toObject();
    return {
      status: 201,
      message: "Turf created successfully",
      timestamp: new Date().toISOString(),
      data: { turf: doc },
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const listTurfsService = async (
  c: Context<AppBindings>,
  query: ListTurfQuerySchemaType,
): Promise<ResponseType> => {
  const user = c.var.user;
  if (!user) throw new HTTPException(401, { message: "Unauthorized" });

  const turfIds = await Permission.find({ user: user._id }).distinct("turf");
  const filter: QueryFilter<Turf> = {
    $or: [{ user: user._id }, { _id: { $in: turfIds } }],
  };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Turf.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const turfs = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && turfs.length > 0
      ? (turfs[turfs.length - 1] as { _id: Types.ObjectId })._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Turfs fetched successfully",
    timestamp: new Date().toISOString(),
    data: { turfs },
    pagination: {
      limit: query.limit,
      nextCursor,
      hasMore,
    },
  };
};

export const getTurfByIdService = async (
  c: Context<AppBindings>,
  turfId: string,
): Promise<ResponseType> => {
  const user = c.var.user;
  if (!user) throw new HTTPException(401, { message: "Unauthorized" });

  const turf = await Turf.findById(turfId).lean();
  if (!turf) throw new HTTPException(404, { message: "Turf not found" });

  return {
    status: 200,
    message: "Turf fetched successfully",
    timestamp: new Date().toISOString(),
    data: { turf },
  };
};

export const updateTurfService = async (
  c: Context<AppBindings>,
  turfId: string,
  json: UpdateTurfSchemaType,
): Promise<ResponseType> => {
  const user = c.var.user;
  if (!user) throw new HTTPException(401, { message: "Unauthorized" });

  if (json.subdomain) {
    const existing = await Turf.findOne({
      subdomain: json.subdomain,
      _id: { $ne: turfId },
    });
    if (existing) {
      throw new HTTPException(400, { message: "Subdomain already taken" });
    }
  }

  const turf = await Turf.findByIdAndUpdate(
    turfId,
    { $set: json },
    { new: true, runValidators: true },
  ).lean();

  if (!turf) throw new HTTPException(404, { message: "Turf not found" });

  return {
    status: 200,
    message: "Turf updated successfully",
    timestamp: new Date().toISOString(),
    data: { turf },
  };
};

export const deleteOrRestoreTurfService = async (
  c: Context<AppBindings>,
  turfId: string,
): Promise<ResponseType> => {
  const user = c.var.user;
  if (!user) throw new HTTPException(401, { message: "Unauthorized" });

  const turf = await Turf.findById(turfId);

  if (!turf) throw new HTTPException(404, { message: "Turf not found" });

  if (turf.deletedAt) {
    turf.deletedAt = null;
  } else {
    const deletedAt = new Date();
    deletedAt.setDate(deletedAt.getDate() + 30); // 30 days
    turf.deletedAt = deletedAt;
  }

  await turf.save();
  return {
    status: 200,
    message: `Turf ${turf.deletedAt ? "restored" : "deleted"} successfully`,
    timestamp: new Date().toISOString(),
    data: { turf: turf.toObject() },
  };
};
