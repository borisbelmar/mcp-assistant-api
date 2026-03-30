import { describe, it, expect } from "vitest";
import mongoose from "mongoose";
import { ProviderConfig } from "../../models/ProviderConfig.js";

const userId = new mongoose.Types.ObjectId();

describe("ProviderConfig model", () => {
  it("validates a Gmail provider config", () => {
    const config = new ProviderConfig({
      userId,
      alias: "work-gmail",
      type: "gmail",
      isEnabled: true,
      clientId: "client-id",
      clientSecretEncrypted: "encrypted-secret",
    });
    const error = config.validateSync();
    expect(error).toBeUndefined();
  });

  it("validates an IMAP provider config", () => {
    const config = new ProviderConfig({
      userId,
      alias: "personal-imap",
      type: "imap",
      host: "imap.example.com",
      port: 993,
      username: "user@example.com",
      passwordEncrypted: "encrypted-password",
    });
    const error = config.validateSync();
    expect(error).toBeUndefined();
  });

  it("validates an S3 vault config", () => {
    const config = new ProviderConfig({
      userId,
      alias: "my-vault",
      type: "s3_vault",
      bucketName: "obsidian-vault",
      region: "auto",
      accessKeyId: "key-id",
      secretAccessKeyEncrypted: "encrypted-key",
    });
    const error = config.validateSync();
    expect(error).toBeUndefined();
  });

  it("fails validation when type is invalid", () => {
    const config = new ProviderConfig({
      userId,
      alias: "bad-config",
      type: "invalid_type",
    });
    const error = config.validateSync();
    expect(error?.errors["type"]).toBeDefined();
  });

  it("fails validation when alias is missing", () => {
    const config = new ProviderConfig({ userId, type: "gmail" });
    const error = config.validateSync();
    expect(error?.errors["alias"]).toBeDefined();
  });

  it("defaults isEnabled to true", () => {
    const config = new ProviderConfig({
      userId,
      alias: "test",
      type: "gmail",
    });
    expect(config.isEnabled).toBe(true);
  });

  it("allows all valid provider types", () => {
    const types = ["gmail", "outlook", "imap", "s3_vault", "obsidian_sync"] as const;
    for (const type of types) {
      const config = new ProviderConfig({ userId, alias: `test-${type}`, type });
      const error = config.validateSync();
      expect(error?.errors["type"]).toBeUndefined();
    }
  });
});
