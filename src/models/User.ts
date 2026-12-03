import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["student", "teacher", "admin"],
      default: "student",
    },

    // şagird sahələri
    school: String,
    grade: String,
    parentName: String,
    parentPhone: String,

    // müəllim sahələri
    subject: String,
    university: String,
    degree: String,
    experience: String,
    price: Number,
    city: String,
    lessonFormat: String,
    approved: { type: Boolean, default: false },
    photo: String,
  },
  { timestamps: true },
);

export default model("User", userSchema);
