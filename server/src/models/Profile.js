import mongoose from "mongoose";

const profileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true, min: 18 },
  photo: { type: String, required: true },
  bio: { type: String, required: true },
  location: { type: String, required: true },
  interests: { type: [String], default: [] },
  // Internal-only seed metadata. It is never serialized in feed responses.
  likedCurrentUser: { type: Boolean, default: false },
  // Keeps the production seed isolated from real profiles.
  seedData: { type: Boolean, default: false, select: false }
}, { timestamps: true });

export const Profile = mongoose.model("Profile", profileSchema);
