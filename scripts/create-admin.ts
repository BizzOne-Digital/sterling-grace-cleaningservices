/**
 * Creates (or resets) the initial admin account from ADMIN_EMAIL / ADMIN_INITIAL_PASSWORD.
 * Usage: npm run create-admin
 * After first login, change the password in Admin > Account Settings and remove
 * ADMIN_INITIAL_PASSWORD from your environment.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Admin } from "../src/models";

async function main() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_INITIAL_PASSWORD) throw new Error("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD");
  if (ADMIN_INITIAL_PASSWORD.length < 10) throw new Error("ADMIN_INITIAL_PASSWORD must be at least 10 characters");
  await mongoose.connect(MONGODB_URI);
  await Admin.syncIndexes();
  const passwordHash = await bcrypt.hash(ADMIN_INITIAL_PASSWORD, 12);
  const email = ADMIN_EMAIL.toLowerCase().trim();
  await Admin.updateOne({ email }, { $set: { passwordHash }, $setOnInsert: { name: "Administrator", email, role: "admin" } }, { upsert: true });
  console.log(`Admin account ready for ${email}`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
