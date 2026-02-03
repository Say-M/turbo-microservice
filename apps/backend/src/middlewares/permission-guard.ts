import { Context } from "hono";
import { QueryFilter, Types } from "mongoose";
import { Permission } from "@/models/permission";
import { Turf } from "@/models/turf";
import { HTTPException } from "hono/http-exception";
import { AppBindings } from "@/app";

type Action = "create" | "read" | "update" | "delete";

type PermissionOpt = { moduleName: string; action: Action };

export const permissionGuard = (opts: PermissionOpt | PermissionOpt[]) => {
  const optsArray: PermissionOpt[] = Array.isArray(opts) ? opts : [opts];

  return async (c: Context<AppBindings>, next: () => Promise<void>) => {
    const user = c.var.user;
    if (!user) throw new HTTPException(401, { message: "Unauthorized" });

    // support both path param `turfId` and query `turfId`
    const rawId = c.req.param("turfId") ?? c.req.query("turfId");
    if (!rawId)
      throw new HTTPException(400, { message: "Missing resource id" });

    let turfId: Types.ObjectId;
    try {
      turfId = new Types.ObjectId(rawId);
    } catch (err) {
      throw new HTTPException(400, { message: "Invalid id" });
    }

    const owner = await Turf.findOne({ _id: turfId, user: user._id });
    if (owner) return next();

    const base: QueryFilter<Permission> = { user: user._id, turf: turfId };
    const orClauses = optsArray.map((o) => ({
      ...base,
      [`permissions.${o.moduleName}.${o.action}`]: true,
    }));

    const has = await Permission.findOne({ $or: orClauses }).lean();
    if (!has) throw new HTTPException(403, { message: "Forbidden" });

    return next();
  };
};

export default permissionGuard;
