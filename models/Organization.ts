import mongoose, { Schema, Model } from "mongoose";
import { IOrganization } from "@/types";

const OrganizationSchema = new Schema<IOrganization>(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phone: { type: String, required: true, trim: true },
        passwordHash: { type: String, required: true },
        logoUrl: { type: String, default: "" },
        description: { type: String, default: "", trim: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

const Organization: Model<IOrganization> =
    mongoose.models.Organization ||
    mongoose.model<IOrganization>("Organization", OrganizationSchema);

export default Organization;