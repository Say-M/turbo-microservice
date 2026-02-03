import { Schema, model, InferSchemaType, Types } from "mongoose";

const schema = new Schema(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
    sport: { type: Schema.Types.ObjectId, ref: "Sport", required: true },
    slot: { type: Schema.Types.ObjectId, ref: "Slot", required: true },
    description: { type: String, required: true, minlength: 3, trim: true },
    rate: { type: Number, min: 1, max: 5 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Review = model("Review", schema);
export type Review = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
