import { describe, it, expect } from "vitest";
import { User } from "../../models/User.js";

describe("User model", () => {
  it("validates a valid user without error", () => {
    const user = new User({
      googleId: "google-123",
      email: "user@test.com",
      name: "Test User",
      picture: "https://example.com/pic.jpg",
    });
    const error = user.validateSync();
    expect(error).toBeUndefined();
  });

  it("fails validation when googleId is missing", () => {
    const user = new User({ email: "user@test.com", name: "Test User" });
    const error = user.validateSync();
    expect(error?.errors["googleId"]).toBeDefined();
  });

  it("fails validation when email is missing", () => {
    const user = new User({ googleId: "google-123", name: "Test User" });
    const error = user.validateSync();
    expect(error?.errors["email"]).toBeDefined();
  });

  it("fails validation when name is missing", () => {
    const user = new User({ googleId: "google-123", email: "user@test.com" });
    const error = user.validateSync();
    expect(error?.errors["name"]).toBeDefined();
  });

  it("picture field is optional", () => {
    const user = new User({
      googleId: "google-123",
      email: "user@test.com",
      name: "Test User",
    });
    const error = user.validateSync();
    expect(error).toBeUndefined();
    expect(user.picture).toBeUndefined();
  });
});
