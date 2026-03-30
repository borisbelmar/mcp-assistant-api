import { describe, it, expect } from "vitest";
import mongoose from "mongoose";
import { Preference } from "../../models/Preference.js";

const userId = new mongoose.Types.ObjectId();

describe("Preference model", () => {
  it("validates with defaults", () => {
    const pref = new Preference({ userId });
    const error = pref.validateSync();
    expect(error).toBeUndefined();
    expect(pref.autoApproveKnownClients).toBe(false);
  });

  it("accepts autoApproveKnownClients true", () => {
    const pref = new Preference({ userId, autoApproveKnownClients: true });
    const error = pref.validateSync();
    expect(error).toBeUndefined();
    expect(pref.autoApproveKnownClients).toBe(true);
  });

  it("fails when userId is missing", () => {
    const pref = new Preference({});
    const error = pref.validateSync();
    expect(error?.errors["userId"]).toBeDefined();
  });
});
