import { InferSchemaType, Schema, model, Types } from "mongoose";

const schema = new Schema(
  {
    turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    ground: { type: Schema.Types.ObjectId, ref: "Ground", required: true },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 255,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 3000,
    },
    features: { type: [String], default: [] },
    status: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    virtuals: {
      slots: {
        options: {
          ref: "Slot",
          localField: "_id",
          foreignField: "sport",
        },
      },
      bookings: {
        options: {
          ref: "Booking",
          localField: "_id",
          foreignField: "sport",
        },
      },
    },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

export const Sport = model("Sport", schema);
export type Sport = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
