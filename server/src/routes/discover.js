import mongoose from "mongoose";
import { Router } from "express";
import { CURRENT_USER_ID } from "../config.js";
import { Profile } from "../models/Profile.js";
import { Swipe } from "../models/Swipe.js";
import { Match } from "../models/Match.js";

export const discoverRouter = Router();

function publicProfile(profile) {
  return {
    id: profile._id,
    name: profile.name,
    age: profile.age,
    photo: profile.photo,
    bio: profile.bio,
    location: profile.location,
    interests: profile.interests
  };
}

discoverRouter.get("/feed", async (_req, res, next) => {
  try {
    const swipedIds = await Swipe.distinct("profileId", { userId: CURRENT_USER_ID });
    const profiles = await Profile.find({ _id: { $nin: swipedIds } })
      .sort({ createdAt: 1 })
      .lean();
    res.json({ profiles: profiles.map(publicProfile) });
  } catch (error) {
    next(error);
  }
});

discoverRouter.post("/swipe", async (req, res, next) => {
  try {
    const { profileId, action } = req.body;
    if (typeof profileId !== "string" || !["like", "pass"].includes(action)) {
      return res.status(400).json({ error: "profileId and a valid action are required." });
    }
    if (!mongoose.isValidObjectId(profileId)) {
      return res.status(400).json({ error: "profileId must be a valid ID." });
    }

    const profile = await Profile.findById(profileId);
    if (!profile) return res.status(404).json({ error: "Profile not found." });

    const existing = await Swipe.findOne({ userId: CURRENT_USER_ID, profileId });
    if (existing) return res.status(409).json({ error: "This profile was already swiped." });

    await Swipe.create({ userId: CURRENT_USER_ID, profileId, action });
    let match = null;

    if (action === "like" && profile.likedCurrentUser) {
      const created = await Match.findOneAndUpdate(
        { userId: CURRENT_USER_ID, profileId },
        { $setOnInsert: { userId: CURRENT_USER_ID, profileId } },
        { upsert: true, new: true }
      );
      match = { id: created._id, profile: publicProfile(profile) };
    }

    res.status(201).json({ match });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: "This profile was already swiped." });
    }
    next(error);
  }
});

discoverRouter.get("/matches", async (_req, res, next) => {
  try {
    const matches = await Match.find({ userId: CURRENT_USER_ID }).populate("profileId").sort({ createdAt: -1 });
    res.json({
      matches: matches.map((match) => ({
        id: match._id,
        createdAt: match.createdAt,
        profile: publicProfile(match.profileId)
      }))
    });
  } catch (error) {
    next(error);
  }
});
