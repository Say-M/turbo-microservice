import { Schema, model, InferSchemaType, Types } from "mongoose";

const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true },
    permissions: {
      type: Map,
      of: new Schema(
        {
          create: { type: Boolean, default: false },
          read: { type: Boolean, default: false },
          update: { type: Boolean, default: false },
          delete: { type: Boolean, default: false },
        },
        { _id: false },
      ),
    },
  },
  { timestamps: true },
);

export const Permission = model("Permission", schema);
export type Permission = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
