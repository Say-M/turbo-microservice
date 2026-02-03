import { InferSchemaType, Schema, model, Types } from "mongoose";
import { ExpenseType } from "@/enums/transaction";

const schema = new Schema(
  {
    turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
    name: { type: String, min: 3, max: 255, required: true, trim: true },
    type: {
      type: String,
      enum: ExpenseType,
      required: true,
    },
    stuff: {
      type: Schema.Types.ObjectId,
      ref: "Stuff",
      required: function () {
        return this.type === ExpenseType.SALARY;
      },
    },
    amount: { type: Number, required: true, min: 1 },
    note: { type: String, max: 3000, trim: true },
    transactionDate: { type: Date, default: Date.now() },
  },
  { timestamps: true }
);

export const Expense = model("Expense", schema);
export type Expense = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
