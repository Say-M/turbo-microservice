import { UnitType } from "@/enums/ground";
import { Schema, model, InferSchemaType, Types } from "mongoose";

const schema = new Schema({
  turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 255,
  },
  size: {
    type: String,
    required: true,
  },
  unit: {
    type: String,
    enum: UnitType,
    required: true,
  },
  status: { type: Boolean, default: true },
});

export const Ground = model("Ground", schema);
export type Ground = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
