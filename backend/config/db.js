import mongoose from "mongoose";

export const connectDB=async()=>{
    const uri = process.env.MONGO_URI;
    if (!uri) {
        throw new Error("MONGO_URI is not set. Add it to backend/.env or to the hosting environment.");
    }

    await mongoose.connect(uri)
    .then(()=>{
        console.log("DB connected")
    })
}