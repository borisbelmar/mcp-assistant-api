import { Schema, model, type Document, type Types } from "mongoose";

export type ProviderType =
  | "gmail"
  | "outlook"
  | "imap"
  | "s3_vault"
  | "obsidian_sync";

export interface IProviderConfig extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  alias: string;
  type: ProviderType;
  isEnabled: boolean;
  // Gmail / Outlook
  clientId?: string;
  clientSecretEncrypted?: string;
  tenantId?: string;
  tokensEncrypted?: string;
  // IMAP
  host?: string;
  port?: number;
  username?: string;
  passwordEncrypted?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  // S3 Vault
  bucketName?: string;
  region?: string;
  endpoint?: string;
  accessKeyId?: string;
  secretAccessKeyEncrypted?: string;
  // Obsidian Sync
  apiTokenEncrypted?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderConfigSchema = new Schema<IProviderConfig>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    alias: { type: String, required: true },
    type: {
      type: String,
      enum: ["gmail", "outlook", "imap", "s3_vault", "obsidian_sync"],
      required: true,
    },
    isEnabled: { type: Boolean, default: true },
    // Gmail / Outlook
    clientId: String,
    clientSecretEncrypted: String,
    tenantId: String,
    tokensEncrypted: String,
    // IMAP
    host: String,
    port: Number,
    username: String,
    passwordEncrypted: String,
    smtpHost: String,
    smtpPort: Number,
    smtpSecure: { type: Boolean, default: true },
    // S3 Vault
    bucketName: String,
    region: String,
    endpoint: String,
    accessKeyId: String,
    secretAccessKeyEncrypted: String,
    // Obsidian Sync
    apiTokenEncrypted: String,
  },
  { timestamps: true }
);

// Un alias único por usuario
ProviderConfigSchema.index({ userId: 1, alias: 1 }, { unique: true });

export const ProviderConfig = model<IProviderConfig>(
  "ProviderConfig",
  ProviderConfigSchema
);
