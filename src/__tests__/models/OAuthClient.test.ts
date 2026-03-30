import { describe, it, expect } from "vitest";
import { OAuthClient } from "../../models/OAuthClient.js";

describe("OAuthClient model", () => {
  it("validates a valid client", () => {
    const client = new OAuthClient({
      clientId: "client-abc",
      clientSecretHashed: "hashed-secret",
      name: "Claude Desktop",
      redirectUris: ["http://localhost:3000/callback"],
      grantTypes: ["authorization_code", "refresh_token"],
    });
    const error = client.validateSync();
    expect(error).toBeUndefined();
  });

  it("fails when clientId is missing", () => {
    const client = new OAuthClient({
      clientSecretHashed: "hashed-secret",
      name: "Claude Desktop",
    });
    const error = client.validateSync();
    expect(error?.errors["clientId"]).toBeDefined();
  });

  it("fails when name is missing", () => {
    const client = new OAuthClient({
      clientId: "client-abc",
      clientSecretHashed: "hashed-secret",
    });
    const error = client.validateSync();
    expect(error?.errors["name"]).toBeDefined();
  });

  it("fails when clientSecretHashed is missing", () => {
    const client = new OAuthClient({
      clientId: "client-abc",
      name: "Claude Desktop",
    });
    const error = client.validateSync();
    expect(error?.errors["clientSecretHashed"]).toBeDefined();
  });

  it("allows empty redirectUris and grantTypes", () => {
    const client = new OAuthClient({
      clientId: "client-abc",
      clientSecretHashed: "hashed-secret",
      name: "Claude Desktop",
    });
    const error = client.validateSync();
    expect(error).toBeUndefined();
    expect(client.redirectUris).toEqual([]);
    expect(client.grantTypes).toEqual([]);
  });
});
