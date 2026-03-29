import { Schema, model, type Document } from "mongoose";

export interface IOAuthClient extends Document {
  clientId: string;
  clientSecretHashed: string;
  name: string;
  redirectUris: string[];
  grantTypes: string[];
  createdAt: Date;
  updatedAt: Date;
}

const OAuthClientSchema = new Schema<IOAuthClient>(
  {
    clientId: { type: String, required: true, unique: true },
    clientSecretHashed: { type: String, required: true },
    name: { type: String, required: true },
    redirectUris: [{ type: String }],
    grantTypes: [{ type: String }],
  },
  { timestamps: true }
);

export const OAuthClient = model<IOAuthClient>("OAuthClient", OAuthClientSchema);
