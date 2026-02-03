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
  status: { type: Boolean, default: true },
});

export const Category = model("Category", schema);
export type Category = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
