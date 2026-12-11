import db from "@/db/db-client"

// Sequelize models
import AirCrash from "@/models/air-crash"
import AirCrashInfoSource from "@/models/air-crash-info-source"
import PhotoBatchAssociation from "@/models/photo-batch-association"
import User from "@/models/user"
import UserSiteAccess from "@/models/user-site-access"

db.addModels([AirCrash, AirCrashInfoSource, PhotoBatchAssociation, User, UserSiteAccess])

AirCrash.establishScopes()
User.establishScopes()

export { AirCrash, AirCrashInfoSource, PhotoBatchAssociation, User, UserSiteAccess }
export { UserRoles, UserStatuses } from "@/models/user"

// Legacy plain models
export * from "./association-legacy"
export * from "./association-types-legacy"
export * from "./category-types-legacy"
export * from "./condition-types-legacy"
export * from "./construction-period-legacy"
export * from "./construction-period-types-legacy"
export * from "./contact-legacy"
export * from "./contact-types-legacy"
export * from "./contributing-resource-types-legacy"
export * from "./coordinate-determination-types-legacy"
export * from "./date-legacy"
export * from "./date-types-legacy"
export * from "./description-legacy"
export * from "./description-types-legacy"
export * from "./designation-types-legacy"
export * from "./first-nation-association-legacy"
export * from "./first-nation-association-types-legacy"
export * from "./functional-use-legacy"
export * from "./functional-use-types-legacy"
export * from "./historical-pattern-legacy"
export * from "./historical-pattern-types-legacy"
export * from "./jurisdiction-types-legacy"
export * from "./name-legacy"
export * from "./owner-consent-types-legacy"
export * from "./ownership-legacy"
export * from "./ownership-types-legacy"
export * from "./place-legacy"
export * from "./place-edit-legacy"
export * from "./previous-ownership-legacy"
export * from "./record-status-types-legacy"
export * from "./record-types-legacy"
export * from "./revision-log-legacy"
export * from "./revision-log-types-legacy"
export * from "./simple-types-legacy"
export * from "./site-access-type-legacy"
export * from "./site-category-types-legacy"
export * from "./site-status-types-legacy"
export * from "./statute-legacy"
export * from "./theme-legacy"
export * from "./web-link-legacy"
export * from "./web-link-types-legacy"
