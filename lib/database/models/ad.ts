import mongoose, { Schema, Document } from "mongoose";
import {
  AD_SLOT_KEYS,
  type AdSlotKey,
} from "@/lib/ad-slots";

export type { AdSlotKey };
export {
  AD_SLOTS,
  AD_SLOT_KEYS,
  LEGACY_AD_PLACEMENT_MAP,
  getAdSlot,
  slotQueryValues,
} from "@/lib/ad-slots";

/** @deprecated use AD_SLOT_KEYS */
export const AD_PLACEMENTS = AD_SLOT_KEYS;
export type AdPlacement = AdSlotKey;

export interface IAd extends Document {
  title: string;
  imageUrl: string;
  linkUrl?: string;
  placements: AdSlotKey[];
  sortOrder: number;
  isActive: boolean;
  openInNewTab: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AdSchema = new Schema<IAd>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    imageUrl: { type: String, required: true, trim: true },
    linkUrl: { type: String, trim: true },
    placements: {
      type: [{ type: String }],
      default: ["material_detail.below_contributor"],
      index: true,
    },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    openInNewTab: { type: Boolean, default: true },
  },
  { timestamps: true }
);

AdSchema.index({ isActive: 1, sortOrder: 1, createdAt: -1 });
AdSchema.index({ placements: 1, isActive: 1, sortOrder: 1 });

export const Ad =
  mongoose.models.Ad || mongoose.model<IAd>("Ad", AdSchema);
