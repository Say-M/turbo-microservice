import { Schema, model, InferSchemaType, Types } from "mongoose";
import { Permission } from "./permission";

const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subdomain: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 63,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    customDomain: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
      sparse: true,
      validate: {
        validator: (value: string | null) => {
          if (value == null || value === "") return true;
          return (
            /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/i.test(value) &&
            value.length <= 253
          );
        },
      },
    },
    customDomainVerified: { type: Boolean, default: false },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 255,
    },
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
          return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(value);
        },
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
    address: {
      city: { type: String, required: true, trim: true },
      street: { type: String, required: true, trim: true },
    },
    facilities: { type: [String], default: [] },
    mapLink: { type: String, trim: true },
    socials: {
      type: {
        facebook: { type: String, trim: true },
        twitter: { type: String, trim: true },
        instagram: { type: String, trim: true },
      },
    },
    status: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

schema.post("deleteOne", async function (doc) {
  await Permission.deleteMany({ turf: doc._id });
});

export const Turf = model("Turf", schema);
export type Turf = InferSchemaType<typeof schema> & {
  _id: Types.ObjectId;
};
