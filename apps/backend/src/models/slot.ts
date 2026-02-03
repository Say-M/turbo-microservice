import { Schema, model, InferSchemaType, Types } from "mongoose";

const schema = new Schema(
  {
    sport: { type: Schema.Types.ObjectId, ref: "Sport", required: true },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 255,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 5,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 5,
    },
    pricePerHour: {
      type: Number,
      min: 1,
    },
    minHours: {
      type: Number,
      required: function (this) {
        return !!this.pricePerHour;
      },
    },
    maxHours: { type: Number },
    pricePerPerson: {
      type: Number,
      min: 1,
    },
    minPerson: {
      type: Number,
      required: function (this) {
        return !!this.pricePerPerson;
      },
    },
    maxPerson: { type: Number },
    bookingAmount: { type: Number, min: 1 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Slot = model("Slot", schema);
export type Slot = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
