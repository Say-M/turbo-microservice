import { InferSchemaType, Schema, model, Types } from "mongoose";
import { GenderType } from "@/enums/gender";

const schema = new Schema(
  {
    turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 255,
      validate: {
        validator: (value: string) => {
          const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9-]+.+.[A-Z]{2,4}/gim;
          return emailRegex.test(value);
        },
        message: "Invalid email",
      },
    },
    mobile: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      minlength: 11,
      maxlength: 11,
    },
    salary: { type: Number, required: true, min: 1 },
    joiningDate: { type: Date },
    gender: { type: String, enum: GenderType, default: GenderType.OTHER },
    status: { type: Boolean, default: true },
    address: { type: String, max: 255, trim: true },
  },
  {
    timestamps: true,
    virtuals: {
      salaries: {
        options: {
          ref: "Expense",
          localField: "_id",
          foreignField: "stuff",
        },
      },
    },
  }
);

export const Stuff = model("Stuff", schema);
export type Stuff = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
