import mongoose, { QueryFilter } from "mongoose";
import { Sport } from "@/models/sport";
import { Slot } from "@/models/slot";
import { ResponseType } from "@repo/common/schemas/response";
import { HTTPException } from "hono/http-exception";
import {
  CreateSportSchemaType,
  UpdateSportSchemaType,
  ListSportQuerySchemaType,
} from "@/schemas/sport";

export const createSportService = async (
  turfId: string,
  json: CreateSportSchemaType,
): Promise<ResponseType> => {
  const { slots, ...data } = json;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const created = await Sport.create([data], { session });

    const sport = created[0]?.toObject();

    const _slots = slots.map((slot) => ({
      ...slot,
      sport: sport?._id,
      maxHours: slot?.maxHours,
      minHours: slot?.minHours,
    }));
    const createdSlots = await Slot.create([..._slots], { session });

    await session.commitTransaction();

    return {
      status: 201,
      message: "Sport created successfully",
      timestamp: new Date().toISOString(),
      data: { sport, slots: createdSlots },
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

export const listSportsService = async (
  query: ListSportQuerySchemaType,
): Promise<ResponseType> => {
  const filter: QueryFilter<Sport> = { turf: query.turfId };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Sport.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const sports = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && sports.length > 0
      ? sports?.[sports.length - 1]?._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Sports fetched successfully",
    timestamp: new Date().toISOString(),
    data: { sports },
    pagination: { limit: query.limit, nextCursor, hasMore },
  };
};

export const getSportByIdService = async (
  turfId: string,
  sportId: string,
): Promise<ResponseType> => {
  const sport = await Sport.findOne({ _id: sportId, turf: turfId }).lean();
  if (!sport) throw new HTTPException(404, { message: "Sport not found" });

  return {
    status: 200,
    message: "Sport fetched successfully",
    timestamp: new Date().toISOString(),
    data: { sport },
  };
};

export const updateSportService = async (
  turfId: string,
  sportId: string,
  json: UpdateSportSchemaType,
): Promise<ResponseType> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { slots, removedSlots, ...sportData } = json;

    const sport = await Sport.findOneAndUpdate(
      { _id: sportId, turf: turfId },
      sportData,
      { new: true, session },
    ).lean();
    if (!sport) throw new HTTPException(404, { message: "Sport not found" });

    let updatedSlots: any[] = [];

    // Handle slot updates and creations
    if (slots && slots.length > 0) {
      for (const slot of slots) {
        const { _id, ...slotData } = slot;

        if (_id) {
          // Update existing slot
          const updated = await Slot.findByIdAndUpdate(_id, slotData, {
            new: true,
            session,
          }).lean();
          if (updated) updatedSlots.push(updated);
        } else {
          // Create new slot
          const created = await Slot.create([{ ...slotData, sport: sportId }], {
            session,
          });
          if (created[0]) updatedSlots.push(created[0].toObject());
        }
      }
    }

    // Delete removed slots
    if (removedSlots && removedSlots.length > 0) {
      await Slot.deleteMany(
        { _id: { $in: removedSlots }, sport: sportId },
        { session },
      );
    }

    await session.commitTransaction();

    return {
      status: 200,
      message: "Sport updated successfully",
      timestamp: new Date().toISOString(),
      data: { sport, slots: updatedSlots },
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

export const deleteSportService = async (
  turfId: string,
  sportId: string,
): Promise<ResponseType> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const sport = await Sport.findOneAndDelete(
      { _id: sportId, turf: turfId },
      { session },
    ).lean();
    if (!sport) throw new HTTPException(404, { message: "Sport not found" });

    // Delete all slots associated with this sport
    await Slot.deleteMany({ sport: sport._id }, { session });

    await session.commitTransaction();

    return {
      status: 200,
      message: "Sport deleted successfully",
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};
