// create user models and schemas
import mongoose, { model, Schema } from "mongoose";
mongoose.connect("mongodb+srv://Harsh:1K4ArTXzC2uLIdyV@cluster0.ecrggbn.mongodb.net/second_brain");
const userSchema = new Schema({
    username: { type: String, unique: true },
    password: String
});
const contentSchema = new Schema({
    title: String,
    link: String,
    tags: { type: [mongoose.Schema.Types.ObjectId], ref: "Tag" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" }
});
export const userModel = model("user", userSchema);
export const contentModel = model("content", contentSchema);
//# sourceMappingURL=db.js.map