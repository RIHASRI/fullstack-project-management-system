import mongoose from "mongoose"

const chatMessageSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderName: { type: String, required: true },
    message: { type: String, required: true, trim: true },
    type: { type: String, enum: ["text", "system"], default: "text" },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const ChatMessage = mongoose.model("ChatMessage", chatMessageSchema)
