import mongoose from "mongoose";

// This will generate many error so best way to handle this is try-catch part: => mongoose.connect(process.env.MONGO_URI)

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection error", error);
    process.exit(1);
  }
};

export default connectDB;
