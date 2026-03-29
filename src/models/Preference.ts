import { Schema, model, type Document, type Types } from "mongoose";

export interface IPreference extends Document {
  userId: Types.ObjectId;
  autoApproveKnownClients: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PreferenceSchema = new Schema<IPreference>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    autoApproveKnownClients: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Preference = model<IPreference>("Preference", PreferenceSchema);
