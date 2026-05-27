import mongoose from "mongoose";

const habitSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    color: { type: String, default: "lavender" },
    isArchived: { type: Boolean, default: false },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const vaultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    habits: { type: [habitSchema], default: [] },
    completions: { type: mongoose.Schema.Types.Mixed, default: {} },
    notes: { type: mongoose.Schema.Types.Mixed, default: {} },
    settings: {
      theme: { type: String, default: "pastel" },
      userName: { type: String, default: "Friend" },
    },
  },
  { timestamps: true }
);

export const Vault = mongoose.model("Vault", vaultSchema);
