import { InferSchemaType, Schema, model, Types } from "mongoose";
import { TransactionType } from "@/enums/transaction";

const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User" },
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    type: {
      type: String,
      enum: TransactionType,
      required: true,
    },
    transactionId: {
      type: String,
      required: function () {
        return this.type !== TransactionType.CASH;
      },
    },
    amount: { type: Number, required: true, min: 1 },
    paidAt: { type: Date, default: Date.now() },
    note: { type: String, max: 3000, trim: true },
  },
  { timestamps: true }
);

export const Transaction = model("Transaction", schema);
export type Transaction = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
