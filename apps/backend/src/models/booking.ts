import { InferSchemaType, Schema, model, Types } from "mongoose";
import { generateRandomId } from "@/utils/generate";

const schema = new Schema(
  {
    type: { type: String, enum: ["Online", "Offline"], required: true },
    bookingId: { type: String, unique: true, sparse: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: function () {
        return this.type === "Online";
      },
    },
    staticUser: { type: Map },
    turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
    staticTurf: { type: Map },
    sport: { type: Schema.Types.ObjectId, ref: "Sport", required: true },
    staticSport: { type: Map },
    ground: { type: Schema.Types.ObjectId, ref: "Ground", required: true },
    staticGround: { type: Map },
    slot: { type: Schema.Types.ObjectId, ref: "Slot", required: true },
    staticSlot: { type: Map },
    checkinDate: { type: Date, required: true },
    checkoutDate: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    bookingAmount: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true, min: 1 },
    bookingStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Cancelled"],
      default: "Pending",
    },
    paymentType: {
      type: String,
      enum: ["Cash", "BKash", "Nagad", "Other"],
      required: function () {
        return this.type === "Online";
      },
    },
    transactionId: {
      type: String,
      required: function () {
        return this.type === "Online" && this.paymentType !== "Cash";
      },
    },
    note: { type: String, max: 3000, trim: true },
  },
  {
    timestamps: true,
    virtuals: {
      transactions: {
        options: {
          ref: "Transaction",
          localField: "_id",
          foreignField: "booking",
        },
      },
    },
  },
);

schema.pre("save", async function () {
  const booking = this;

  // If bookingId is already set, skip generating
  if (booking.bookingId) {
    return;
  }

  // Generate a unique bookingId
  let uniqueId = "";
  let idExists = true;

  // Continue generating new IDs until a unique one is found
  while (idExists) {
    uniqueId = generateRandomId(8); // Generate an ID of length 8
    const existingBooking = await model("Booking").findOne({
      bookingId: uniqueId,
    });
    if (!existingBooking) {
      idExists = false; // If no existing booking with that ID, break the loop
    }
  }

  // Set the unique bookingId
  booking.bookingId = uniqueId;
});

export const Booking = model("Booking", schema);
export type Booking = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
