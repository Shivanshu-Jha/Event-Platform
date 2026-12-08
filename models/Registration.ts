import mongoose, { Schema, Model } from "mongoose";
import { IRegistration } from "@/types";

const RegistrationSchema = new Schema<IRegistration>(
    {
        eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
        organizationId: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true,
        },
        registrationCode: { type: String, required: true, unique: true, index: true },
        ticketCategoryId: { type: String, required: true },
        ticketCategoryName: { type: String, required: true },
        participantName: { type: String, required: true, trim: true },
        participantEmail: { type: String, required: true, lowercase: true, trim: true },
        participantPhone: { type: String, default: "" },
        responses: { type: Schema.Types.Mixed, required: true },
    },
    { timestamps: true }
);

const Registration: Model<IRegistration> =
    mongoose.models.Registration ||
    mongoose.model<IRegistration>("Registration", RegistrationSchema);

export default Registration;