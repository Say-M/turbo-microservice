import { Schema, model, InferSchemaType, Types } from "mongoose";

const schema = new Schema(
  {
    turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
    name: { type: String, min: 3, max: 255, required: true, trim: true },
    type: {
      type: String,
      enum: ["Equipment", "Booking", "Other"],
      required: true,
    },
    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: function () {
        return this.type === "Booking";
      },
    },
    amount: { type: Number, required: true, min: 1 },
    note: { type: String, max: 3000, trim: true },
    transactionDate: { type: Date, default: Date.now() },
  },
  { timestamps: true },
);

export const Income = model("Income", schema);
export type Income = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
