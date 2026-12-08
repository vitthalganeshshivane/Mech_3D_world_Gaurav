# Mech3D World — Database Schema (MongoDB / Mongoose)

All collections include `createdAt` and `updatedAt` timestamps (`{ timestamps: true }`).

## 1. `users` (Customers)
- `fullName`: String (required, trimmed)
- `email`: String (required, unique, lowercase, trimmed, indexed)
- `mobile`: String (required, unique, trimmed, indexed)
- `passwordHash`: String (required, `select: false`)
- `role`: String (enum `['customer']`, default `'customer'`)
- `isActive`: Boolean (default `true`)

## 2. `admins` (Administrators)
- `fullName`: String (required)
- `email`: String (required, unique, lowercase, trimmed)
- `passwordHash`: String (required, `select: false`)
- `role`: String (enum `['admin']`, default `'admin'`)
- `mustChangePassword`: Boolean (default `false`)
- `lastLoginAt`: Date

## 3. `categories`
- `name`: String (required, unique)
- `slug`: String (required, unique, lowercase, indexed)
- `description`: String
- `image`: `{ url: String, publicId: String }`
- `displayOrder`: Number (default `0`)
- `isActive`: Boolean (default `true`)
- `isArchived`: Boolean (default `false`)

## 4. `subcategories`
- `name`: String (required)
- `slug`: String (required, lowercase, indexed)
- `category`: ObjectId (ref `'Category'`, required, indexed)
- `description`: String
- `displayOrder`: Number (default `0`)
- `isActive`: Boolean (default `true`)
- `isArchived`: Boolean (default `false`)
- Compound unique index: `{ category: 1, slug: 1 }`

## 5. `materials`
- `name`: String (required, unique)
- `slug`: String (required, unique, lowercase)
- `description`: String
- `technicalDetails`: String
- `isActive`: Boolean (default `true`)
- `isArchived`: Boolean (default `false`)

## 6. `colours`
- `name`: String (required, unique)
- `slug`: String (required, unique, lowercase)
- `hexCode`: String (optional)
- `description`: String
- `isActive`: Boolean (default `true`)
- `isArchived`: Boolean (default `false`)

## 7. `products`
- `name`: String (required, trimmed)
- `slug`: String (required, unique, lowercase, indexed)
- `sku`: String (optional, trimmed)
- `shortDescription`: String
- `fullDescription`: String
- `category`: ObjectId (ref `'Category'`, required, indexed)
- `subcategory`: ObjectId (ref `'Subcategory'`, optional, indexed)
- `tags`: [String]
- `status`: String (enum `['draft', 'published', 'archived']`, default `'draft'`, indexed)
- `availability`: String (enum `['available_for_enquiry', 'made_to_order', 'temporarily_unavailable', 'archived']`, default `'available_for_enquiry'`, indexed)
- `isFeatured`: Boolean (default `false`, indexed)
- `isCustomizable`: Boolean (default `false`)
- `productionType`: String
- `price`: Number (min `0`; required before `status` can be `'published'`)
- `salePrice`: Number (optional, min `0`)
- `currency`: String (default `'INR'`)
- `dimensions`: `{ lengthMm: Number, widthMm: Number, heightMm: Number }`
- `weightGrams`: Number
- `estimatedPrintTime`: String
- `materials`: [ObjectId (ref `'Material'`)]
- `colours`: [ObjectId (ref `'Colour'`)]
- `layerHeight`: String
- `infillPercentage`: Number
- `printOrientationNotes`: String
- `numberOfParts`: Number
- `assemblyRequired`: Boolean
- `mainImage`: `{ url: String, publicId: String, alt: String }`
- `gallery`: `[{ url: String, publicId: String, alt: String, order: Number }]`
- `model3d`: `{ available: Boolean, originalFilename: String, format: String, fileSize: Number, publicId: String, secureUrl: String, previewUrl: String, previewPublicId: String, uploadedAt: Date }`
- `paymentTerms`: `{ advanceType: String ('percentage'|'fixed'|'none'), advanceValue: Number, remainingNote: String, instructions: String, refundPolicy: String, cancellationPolicy: String }`
- `isDeleted`: Boolean (default `false`, indexed)
- `deletedAt`: Date
- Text index on `name`, `shortDescription`, `fullDescription`, `sku`, `tags`.

## 8. `carts`
- `customer`: ObjectId (ref `'User'`, unique, required)
- `items`: `[{ product: ObjectId (ref 'Product'), quantity: Number (min 1), preferredMaterial: ObjectId (ref 'Material'), preferredColour: ObjectId (ref 'Colour'), notes: String }]`

## 9. `wishlists`
- `customer`: ObjectId (ref `'User'`, unique, required)
- `products`: [ObjectId (ref `'Product'`)]

## 10. `collections`
- `customer`: ObjectId (ref `'User'`, required, indexed)
- `name`: String (required, trimmed)
- `description`: String
- `products`: [ObjectId (ref `'Product'`)]

## 11. `addresses`
- `customer`: ObjectId (ref `'User'`, required, indexed)
- `title`, `recipientName`, `mobile`, `addressLine1`, `addressLine2`, `city`, `state`, `postalCode`, `country`, `landmark`
- `isDefault`: Boolean (default `false`)

## 12. `enquiries`
- `referenceNumber`: String (required, unique, indexed)
- `customer`: ObjectId (ref `'User'`, required, indexed)
- `enquiryType`: String (enum `['individual', 'cart', 'custom']`, required, indexed)
- `items`: `[{ product: ObjectId (ref 'Product'), productSnapshot: Object, quantity: Number, preferredMaterialName: String, preferredColourName: String, customizationNotes: String }]`
- `customDetails`: `{ projectName, description, intendedUse, lengthMm, widthMm, heightMm, preferredMaterial, preferredColour, quantity, additionalRequirements }`
- `deliveryAddressSnapshot`: Object
- `customerNotes`: String
- `adminNotes`: String
- `status`: String (enum `['New Enquiry', 'Under Discussion', 'Quotation Sent', 'Accepted', 'Rejected', 'Cancelled', 'In Production', 'Ready for Delivery', 'Completed']`, default `'New Enquiry'`, indexed)
- `statusHistory`: `[{ previousStatus, newStatus, changedByAdmin: ObjectId (ref 'Admin'), note, changedAt }]`
- `paymentTermsOverride`: `{ isOverridden: Boolean, advanceType: String, advanceValue: Number, agreedAdvanceAmount: Number, remainingAmount: Number, instructions: String, refundPolicy: String, cancellationPolicy: String, paymentRecordedStatus: String, recordedAmount: Number, recordedNote: String }`

## 13. `quotations`
- `quotationNumber`: String (required, unique, indexed)
- `enquiry`: ObjectId (ref `'Enquiry'`, required, indexed)
- `customer`: ObjectId (ref `'User'`, required, indexed)
- `version`: Number (default `1`)
- `lineItems`: `[{ description, quantity, unitPrice, subtotal, customizationDetails }]`
- `additionalCharges`: Number (default `0`)
- `discount`: Number (default `0`)
- `finalAmount`: Number (required)
- `currency`: String (default `'INR'`)
- `validUntil`: Date
- `notes`: String
- `status`: String (enum `['Draft', 'Sent', 'Accepted', 'Rejected', 'Superseded']`, default `'Draft'`)
- `paymentTermsSnapshot`: Object

## 14. `productionJobs`
- `jobReference`: String (required, unique)
- `enquiry`: ObjectId (ref `'Enquiry'`, required, indexed)
- `customer`: ObjectId (ref `'User'`, required, indexed)
- `itemsSummary`: String
- `material`: String
- `colour`: String
- `printingNotes`: String
- `estimatedCompletionDate`: Date
- `status`: String (enum `['Not Started', 'Preparing', 'Printing', 'Post Processing', 'Quality Check', 'Completed']`, default `'Not Started'`)
- `adminNotes`: String

## 15. `deliveries`
- `enquiry`: ObjectId (ref `'Enquiry'`, required, unique)
- `customer`: ObjectId (ref `'User'`, required, indexed)
- `deliveryAddressSnapshot`: Object
- `recipientName`, `deliveryMethod`, `courierName`, `trackingReference`, `dispatchDate`, `expectedDeliveryDate`, `deliveryNotes`
- `status`: String (enum `['Not Dispatched', 'Ready for Dispatch', 'Dispatched', 'Out for Delivery', 'Delivered', 'Delivery Issue']`, default `'Not Dispatched'`)

## 16. `reviews`
- `product`: ObjectId (ref `'Product'`, required, indexed)
- `customer`: ObjectId (ref `'User'`, required, indexed)
- `rating`: Number (min `1`, max `5`, required)
- `title`: String (required)
- `content`: String (required)
- `moderationStatus`: String (enum `['Pending Approval', 'Approved', 'Rejected', 'Hidden']`, default `'Pending Approval'`, indexed)
- `moderatedBy`: ObjectId (ref `'Admin'`)
- `moderatedAt`: Date
- `moderationNote`: String
- Compound unique index: `{ product: 1, customer: 1 }` (one review per customer per product)

## 17. `notifications`
- `recipientRole`: String (enum `['customer', 'admin']`, required, indexed)
- `recipientUser`: ObjectId (ref `'User'`, indexed)
- `title`, `message`, `type`, `actionUrl`
- `relatedEnquiry`: ObjectId (ref `'Enquiry'`)
- `relatedQuotation`: ObjectId (ref `'Quotation'`)
- `relatedReview`: ObjectId (ref `'Review'`)
- `isRead`: Boolean (default `false`, indexed)
- `readAt`: Date

## 18. `pushSubscriptions`
- `user`: ObjectId (ref `'User'`, indexed)
- `admin`: ObjectId (ref `'Admin'`, indexed)
- `role`: String (enum `['customer', 'admin']`, required)
- `endpoint`: String (required, unique)
- `keys`: `{ p256dh: String, auth: String }`
- `userAgent`: String
- `isActive`: Boolean (default `true`)

## 19. `websiteSettings` (Singleton)
- `key`: String (unique, default `'global'`)
- `businessName`: String (default `'Mech3D World'`)
- `logo`: `{ url: String, publicId: String }`
- `contactEmail`, `contactMobile`, `whatsappNumber`, `address`
- `socialLinks`: `{ instagram, youtube, linkedin, facebook, x }`
- `heroTitle`, `heroSubtitle`, `promoBannerText`, `footerText`
- `currency`: String (default `'INR'`)
- `machineConfig`: `{ machineName: String, printingTechnology: String, buildPlateXMm: Number (default 180), buildPlateYMm: Number (default 180), maxZMm: Number (default null), unit: String (default 'mm') }`
- `policies`: `{ privacyPolicy, termsAndConditions, defaultRefundPolicy }`

## 20. `activityLogs`
- `actorRole`: String
- `actorId`: ObjectId
- `action`: String
- `entityType`: String
- `entityId`: ObjectId
- `details`: Object
