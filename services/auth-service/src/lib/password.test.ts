import bcrypt from "bcryptjs";

describe("password hashing", () => {
  it("hashes and compares", async () => {
    const hash = await bcrypt.hash("password123", 8);
    expect(await bcrypt.compare("password123", hash)).toBe(true);
    expect(await bcrypt.compare("wrong", hash)).toBe(false);
  });
});
