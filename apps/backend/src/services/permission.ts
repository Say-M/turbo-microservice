import { QueryFilter } from "mongoose";
import { Permission } from "@/models/permission";
import { ResponseType } from "@repo/common/schemas/response";
import { HTTPException } from "hono/http-exception";
import {
  CreatePermissionSchemaType,
  UpdatePermissionSchemaType,
  ListPermissionQuerySchemaType,
} from "@/schemas/permission";

export const createPermissionService = async (
  turfId: string,
  json: CreatePermissionSchemaType,
): Promise<ResponseType> => {
  // Check if permission already exists for this user and turf
  const existing = await Permission.findOne({
    user: json.userId,
    turf: turfId,
  });
  if (existing) {
    throw new HTTPException(400, {
      message: "Permission already exists for this user",
    });
  }

  const created = await Permission.create({
    user: json.userId,
    turf: turfId,
    name: json.name,
    role: json.role,
    permissions: json.permissions || {},
  });

  return {
    status: 201,
    message: "Permission created successfully",
    timestamp: new Date().toISOString(),
    data: { permission: created.toObject() },
  };
};

export const listPermissionsService = async (
  query: ListPermissionQuerySchemaType,
): Promise<ResponseType> => {
  const filter: QueryFilter<Permission> = {
    turf: query.turfId,
  };
  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const items = await Permission.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = items.length > query.limit;
  const permissions = hasMore ? items.slice(0, query.limit) : items;
  const nextCursor =
    hasMore && permissions.length > 0
      ? permissions?.[permissions.length - 1]?._id.toString()
      : undefined;

  return {
    status: 200,
    message: "Permissions fetched successfully",
    timestamp: new Date().toISOString(),
    data: { permissions },
    pagination: { limit: query.limit, nextCursor, hasMore },
  };
};

export const getPermissionByIdService = async (
  turfId: string,
  permissionId: string,
): Promise<ResponseType> => {
  const permission = await Permission.findOne({
    _id: permissionId,
    turf: turfId,
  }).lean();
  if (!permission)
    throw new HTTPException(404, { message: "Permission not found" });

  return {
    status: 200,
    message: "Permission fetched successfully",
    timestamp: new Date().toISOString(),
    data: { permission },
  };
};

export const updatePermissionService = async (
  turfId: string,
  permissionId: string,
  json: UpdatePermissionSchemaType,
): Promise<ResponseType> => {
  const permission = await Permission.findOneAndUpdate(
    { _id: permissionId, turf: turfId },
    {
      ...(json.name && { name: json.name }),
      ...(json.role && { role: json.role }),
      ...(json.permissions && { permissions: json.permissions }),
    },
    { new: true },
  ).lean();
  if (!permission)
    throw new HTTPException(404, { message: "Permission not found" });

  return {
    status: 200,
    message: "Permission updated successfully",
    timestamp: new Date().toISOString(),
    data: { permission },
  };
};

export const deletePermissionService = async (
  turfId: string,
  permissionId: string,
): Promise<ResponseType> => {
  const permission = await Permission.findOneAndDelete({
    _id: permissionId,
    turf: turfId,
  }).lean();
  if (!permission)
    throw new HTTPException(404, { message: "Permission not found" });

  return {
    status: 200,
    message: "Permission deleted successfully",
    timestamp: new Date().toISOString(),
  };
};
