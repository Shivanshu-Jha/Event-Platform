import mongoose, { Schema, Model } from "mongoose";
import {
    IEvent,
    IFormField,
    ILandingSection,
    ITicketCategory,
} from "@/types";

const FormFieldSchema = new Schema<IFormField>(
    {
        id: { type: String, required: true },
        label: { type: String, required: true, trim: true },
        name: { type: String, required: true, trim: true },
        type: {
            type: String,
            enum: [
                "short_text",
                "long_text",
                "email",
                "phone",
                "number",
                "dropdown",
                "radio",
                "checkbox",
                "date",
            ],
            required: true,
        },
        required: { type: Boolean, default: false },
        placeholder: { type: String, default: "" },
        options: [{ type: String }],
    },
    { _id: false }
);

const LandingSectionSchema = new Schema<ILandingSection>(
    {
        id: { type: String, required: true },
        type: {
            type: String,
            enum: ["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"],
            required: true,
        },
        title: { type: String, required: true, trim: true },
        content: { type: String, default: "" },
        order: { type: Number, required: true },
        visible: { type: Boolean, default: true },
    },
    { _id: false }
);

const TicketCategorySchema = new Schema<ITicketCategory>(
    {
        id: { type: String, required: true },
        name: { type: String, required: true, trim: true },
        description: { type: String, default: "" },
        quantity: { type: Number, required: true, min: 1 },
        soldCount: { type: Number, default: 0, min: 0 },
    },
    { _id: false }
);

const EventSchema = new Schema<IEvent>(
    {
        organizationId: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true,
        },
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },
        category: { type: String, required: true, trim: true },
        date: { type: String, required: true },
        startTime: { type: String, required: true },
        endTime: { type: String, required: true },
        mode: { type: String, enum: ["online", "offline", "hybrid"], default: "offline" },
        venueOrLink: { type: String, required: true, trim: true },
        organizerName: { type: String, required: true, trim: true },
        contactEmail: { type: String, required: true, trim: true },
        contactPhone: { type: String, default: "" },
        bannerUrl: { type: String, default: "" },
        logoUrl: { type: String, default: "" },
        status: {
            type: String,
            enum: ["draft", "published", "unpublished", "closed", "cancelled"],
            default: "draft",
        },
        registrationStart: { type: Date },
        registrationEnd: { type: Date },
        maxCapacity: { type: Number, required: true, min: 1 },
        landingPage: {
            heroTitle: { type: String, default: "" },
            heroSubtitle: { type: String, default: "" },
            highlights: [{ type: String }],
            primaryColor: { type: String, default: "#2563eb" },
            fontFamily: { type: String, enum: ["sans", "serif", "mono"], default: "sans" },
            sections: { type: [LandingSectionSchema], default: [] },
        },
        formFields: { type: [FormFieldSchema], default: [] },
        ticketCategories: { type: [TicketCategorySchema], default: [] },
    },
    { timestamps: true }
);

const Event: Model<IEvent> =
    mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

export default Event;