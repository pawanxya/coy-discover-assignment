import mongoose from "mongoose";
import { config, CURRENT_USER_ID } from "./config.js";
import { Profile } from "./models/Profile.js";
import { Swipe } from "./models/Swipe.js";
import { Match } from "./models/Match.js";

const people = [
  ["Aanya", 22, "Bengaluru", "Design student who keeps a tiny sketchbook in every bag.", ["Illustration", "Chai", "Museums"], true],
  ["Riya", 23, "Mumbai", "Finding the city's best late-night dosa one walk at a time.", ["Food trails", "Cinema", "Walking"], false],
  ["Meera", 24, "Delhi", "Amateur photographer with a soft spot for overcast mornings.", ["Photography", "Indie music", "Books"], true],
  ["Ishita", 21, "Pune", "Will trade playlist recommendations for pastry recommendations.", ["Baking", "Pop culture", "Playlists"], false],
  ["Kavya", 25, "Bengaluru", "Product nerd, weekend climber, very serious about breakfast.", ["Bouldering", "Startups", "Coffee"], true],
  ["Naina", 23, "Chandigarh", "Learning pottery slowly and dancing badly, enthusiastically.", ["Pottery", "Dance", "Travel"], false],
  ["Tara", 22, "Hyderabad", "I collect postcards and make extremely specific travel maps.", ["Travel", "Stationery", "Jazz"], false],
  ["Diya", 24, "Kolkata", "Reader of long novels and finder of quiet bookstores.", ["Reading", "Theatre", "Cats"], true],
  ["Sana", 21, "Jaipur", "Architecture student with a camera roll full of doors.", ["Architecture", "Photos", "Thrifting"], false],
  ["Anika", 25, "Chennai", "Beach mornings, badminton evenings, biryani always.", ["Badminton", "Beach", "Cooking"], true],
  ["Zoya", 23, "Goa", "Freelance writer looking for someone who asks good questions.", ["Writing", "Films", "Yoga"], false],
  ["Pihu", 22, "Ahmedabad", "Here for shared laughs and a better recommendation algorithm.", ["Memes", "Cafes", "Board games"], false],
  ["Maya", 24, "Kochi", "Making playlists for moods that do not have names yet.", ["Music", "Sailing", "Art"], true],
  ["Leela", 23, "Bengaluru", "Aspiring runner, committed brunch companion.", ["Running", "Brunch", "Podcasts"], false],
  ["Aditi", 26, "Delhi", "New to the city and always up for an unplanned gallery visit.", ["Galleries", "Fashion", "History"], false],
  ["Ira", 22, "Pune", "Engineer by weekday, terrible karaoke partner by weekend.", ["Karaoke", "Tech", "Dogs"], true],
  ["Alia", 24, "Mumbai", "I know a suspicious amount about coffee and Formula 1.", ["F1", "Coffee", "Documentaries"], false],
  ["Sia", 21, "Indore", "Painter, plant parent, patient listener.", ["Painting", "Plants", "Poetry"], false],
  ["Rhea", 25, "Bengaluru", "Seeking climbing buddies and people who send voice notes.", ["Climbing", "Voice notes", "Thai food"], true],
  ["Mira", 23, "Lucknow", "Classical music fan with a modern recipe collection.", ["Music", "Cooking", "Culture"], false],
  ["Noor", 24, "Hyderabad", "Usually at a gig, a bookstore, or trying a new pasta shape.", ["Live music", "Books", "Pasta"], false],
  ["Kiara", 22, "Surat", "Weekend cyclist and full-time optimist.", ["Cycling", "Sunsets", "Comedy"], true],
  ["Avni", 26, "Delhi", "From spreadsheet tabs to mountain trails in under 24 hours.", ["Hiking", "Finance", "Tea"], false],
  ["Jia", 23, "Chennai", "Movie marathoner, museum wanderer, friend to every dog.", ["Movies", "Museums", "Dogs"], false],
  ["Vanya", 24, "Bengaluru", "Trying to make ordinary Tuesday nights more interesting.", ["Trivia", "Cooking", "Comedy"], true],
  ["Simran", 22, "Amritsar", "Obsessed with travel stories and good window seats.", ["Travel", "Writing", "Dessert"], false],
  ["Myra", 25, "Mumbai", "Dancer who will absolutely make you rate the playlist.", ["Dance", "R&B", "Street food"], false],
  ["Aarohi", 21, "Kolkata", "Quiet until the conversation gets to films or football.", ["Football", "Films", "Sketching"], true],
  ["Tanvi", 24, "Pune", "Early riser, late reader, enthusiastic amateur cook.", ["Cooking", "Reading", "Pilates"], false],
  ["Yamini", 23, "Jaipur", "Building a life with more tiny adventures in it.", ["Road trips", "Art", "Cafes"], false]
];

if (config.isProduction && process.env.ALLOW_SEED !== "true") {
  throw new Error("Refusing to seed production. Run with ALLOW_SEED=true only for the initial demo-data seed.");
}

async function seed() {
  await mongoose.connect(config.mongoUri);

  try {
    await Profile.deleteMany({ seedData: true });
    await Swipe.deleteMany({ userId: CURRENT_USER_ID });
    await Match.deleteMany({ userId: CURRENT_USER_ID });
    await Profile.insertMany(people.map(([name, age, location, bio, interests, likedCurrentUser], index) => ({
      name,
      age,
      location,
      bio,
      interests,
      likedCurrentUser,
      seedData: true,
      photo: `https://i.pravatar.cc/800?img=${index + 10}`
    })));
    console.log("Seeded 30 demo profiles and reset demo decisions.");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
});
