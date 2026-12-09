import { Types } from "mongoose";

// 1. Organization Types

export interface IOrganization {
    _id?: Types.ObjectId | string;
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
    logoUrl?: string;
    description?: string;
    isActive: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
}

// Safe client-facing organization shape (omits passwordHash)
export type SafeOrganization = Omit<IOrganization, "passwordHash">;

// 2. Event, Landing Page & Form Types

export type EventMode = "online" | "offline" | "hybrid";

export type EventStatus =
    | "draft"
    | "published"
    | "unpublished"
    | "closed"
    | "cancelled";

export type FieldType =
    | "short_text"
    | "long_text"
    | "email"
    | "phone"
    | "number"
    | "dropdown"
    | "radio"
    | "checkbox"
    | "date";

export interface IFormField {
    id: string;
    label: string;
    name: string;
    type: FieldType;
    required: boolean;
    placeholder?: string;
    options?: string[];
}

export type SectionType =
    | "about"
    | "schedule"
    | "speakers"
    | "sponsors"
    | "venue"
    | "faqs"
    | "contact";

export interface ILandingSection {
    id: string;
    type: SectionType;
    title: string;
    content: string;
    order: number;
    visible: boolean;
}

export type LandingFontFamily = "sans" | "serif" | "mono";

export interface ILandingPageConfig {
    heroTitle: string;
    heroSubtitle: string;
    highlights: string[];
    primaryColor: string;
    fontFamily: LandingFontFamily;
    sections: ILandingSection[];
}

export interface ITicketCategory {
    id: string;
    name: string;
    description?: string;
    quantity: number;
    soldCount: number;
}

export interface IEvent {
    _id?: Types.ObjectId | string;
    organizationId: Types.ObjectId | string;
    slug: string;
    title: string;
    description: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: EventMode;
    venueOrLink: string;
    organizerName: string;
    contactEmail: string;
    contactPhone?: string;
    bannerUrl?: string;
    logoUrl?: string;
    status?: EventStatus;
    registrationStart?: Date | string;
    registrationEnd?: Date | string;
    maxCapacity: number;
    landingPage: ILandingPageConfig;
    formFields: IFormField[];
    ticketCategories: ITicketCategory[];
    createdAt?: Date | string;
    updatedAt?: Date | string;
}

// 3. Participant Registration Types

export type RegistrationFieldValue = string | string[] | boolean | number;

export interface IRegistration {
    _id?: Types.ObjectId | string;
    eventId: Types.ObjectId | string;
    organizationId: Types.ObjectId | string;
    registrationCode: string;
    ticketCategoryId: string;
    ticketCategoryName: string;
    participantName: string;
    participantEmail: string;
    participantPhone?: string;
    responses: Record<string, RegistrationFieldValue>;
    createdAt?: Date | string;
    updatedAt?: Date | string;
}


// 4. Auth & API Helper Types

export interface JWTPayloadData {
    organizationId: string;
    email: string;
    name: string;
}

export interface ApiResponse<T = unknown> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
}