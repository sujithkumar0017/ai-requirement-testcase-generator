import { z } from "zod";

// ==========================================
// SSRF & URL Validation Schemas
// ==========================================

export const UrlValidationSchema = z.string().url("Must be a valid HTTP or HTTPS URL").refine((val) => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}, { message: "Only HTTP and HTTPS protocols are supported" });

// ==========================================
// Authentication Schemas
// ==========================================

export const AuthTypeSchema = z.enum(["none", "credentials"]);
export type AuthType = z.infer<typeof AuthTypeSchema>;

export const AuthConfigSchema = z.object({
  type: AuthTypeSchema,
  username: z.string().optional(),
  password: z.string().optional(),
});
export type AuthConfig = z.infer<typeof AuthConfigSchema>;

// ==========================================
// Analysis Configuration (Foundation)
// ==========================================

export const AnalysisInputSchema = z.object({
  requirementDoc: z.object({
    name: z.string().min(0),
    content: z.string().min(1, "Requirement document cannot be empty"),
    fileType: z.enum(["md", "txt"]),
    sizeBytes: z.number().int().nonnegative(),
  }),
  websiteUrl: UrlValidationSchema,
  auth: AuthConfigSchema,
});
export type AnalysisInput = z.infer<typeof AnalysisInputSchema>;

// ==========================================
// Browser Snapshot POC Schemas (Playwright)
// ==========================================

export const ControlTypeSchema = z.enum([
  "button",
  "link",
  "textbox",
  "password",
  "checkbox",
  "radio",
  "select",
  "combobox",
  "heading",
  "form",
  "navigation",
  "interactive",
  "other"
]);
export type ControlType = z.infer<typeof ControlTypeSchema>;

export const UiControlSchema = z.object({
  id: z.string(),
  dataTest: z.string().nullable().optional(),
  type: ControlTypeSchema,
  role: z.string(),
  accessibleName: z.string(),
  tagName: z.string(),
  isVisible: z.boolean(),
  isEnabled: z.boolean(),
  value: z.string().optional(),
  placeholder: z.string().optional(),
  href: z.string().optional(),
  inputType: z.string().optional(),
  isMandatory: z.boolean().optional(),
});
export type UiControl = z.infer<typeof UiControlSchema>;

export const FormSnapshotSchema = z.object({
  id: z.string(),
  action: z.string().optional(),
  method: z.string().optional(),
  controlsCount: z.number(),
  hasSubmitButton: z.boolean(),
});
export type FormSnapshot = z.infer<typeof FormSnapshotSchema>;

export const ApplicationSnapshotSchema = z.object({
  url: z.string().url(),
  finalUrl: z.string().url(),
  pageTitle: z.string(),
  timestamp: z.string(),
  responseTimeMs: z.number(),
  headings: z.array(z.object({
    level: z.number().int().min(0).max(6),
    text: z.string(),
  })),
  controls: z.array(UiControlSchema),
  forms: z.array(FormSnapshotSchema),
  textContent: z.string().optional(),
  stats: z.object({
    totalHeadings: z.number(),
    totalButtons: z.number(),
    totalLinks: z.number(),
    totalInputs: z.number(),
    totalForms: z.number(),
    totalInteractive: z.number(),
  }),
});
export type ApplicationSnapshot = z.infer<typeof ApplicationSnapshotSchema>;

export const BrowserPocRequestSchema = z.object({
  url: UrlValidationSchema,
});
export type BrowserPocRequest = z.infer<typeof BrowserPocRequestSchema>;

export const BrowserPocResponseSchema = z.object({
  success: z.boolean(),
  verdict: z.enum(["BROWSER POC: PASS", "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME"]),
  testedUrl: z.string(),
  snapshot: ApplicationSnapshotSchema.optional(),
  technicalDetails: z.object({
    browserEngine: z.string(),
    launchedSuccessfully: z.boolean(),
    pageLoadedSuccessfully: z.boolean(),
    executionDurationMs: z.number(),
    runtimeRestrictions: z.array(z.string()),
    errorMessage: z.string().optional(),
    technicalReason: z.string().optional(),
  }),
});
export type BrowserPocResponse = z.infer<typeof BrowserPocResponseSchema>;

// ==========================================
// Requirement Structure (Foundation Contract)
// ==========================================

export const RequirementCategorySchema = z.enum([
  "Functional",
  "Validation",
  "Authentication",
  "Authorization",
  "Navigation",
  "Business Rule",
  "Form Behavior",
  "Data Display",
  "Workflow",
  "Error Handling",
  "Non-UI",
  "Non-Functional",
  "Unsupported / Unclear",
]);
export type RequirementCategory = z.infer<typeof RequirementCategorySchema>;

export const UiObservabilitySchema = z.enum([
  "UI_OBSERVABLE",
  "PARTIALLY_UI_OBSERVABLE",
  "NON_UI",
  "UNKNOWN",
]);
export type UiObservability = z.infer<typeof UiObservabilitySchema>;

export const RequirementMappingStatusSchema = z.enum([
  "MAPPED",
  "PARTIALLY_MAPPED",
  "NOT_MAPPED",
  "BLOCKED",
  "NOT_UI_VERIFIABLE",
]);
export type RequirementMappingStatus = z.infer<typeof RequirementMappingStatusSchema>;

export const RequirementCoverageStatusSchema = z.enum([
  "COVERED",
  "PARTIALLY_COVERED",
  "NOT_COVERED",
  "BLOCKED",
  "NOT_UI_VERIFIABLE",
  "NEEDS_CLARIFICATION",
]);
export type RequirementCoverageStatus = z.infer<typeof RequirementCoverageStatusSchema>;

export const StructuredRequirementSchema = z.object({
  id: z.string(),
  title: z.string(),
  originalText: z.string(),
  sourceExcerpt: z.string().optional(),
  category: RequirementCategorySchema,
  actor: z.string().optional(),
  preconditions: z.array(z.string()).optional(),
  expectedBehavior: z.string(),
  validationRule: z.string().optional(),
  observability: UiObservabilitySchema,
  mappingStatus: RequirementMappingStatusSchema.default("NOT_MAPPED"),
  coverageStatus: RequirementCoverageStatusSchema.default("NOT_COVERED"),
  blockerReason: z.string().optional(),
  clarificationNotes: z.string().optional(),
});
export type StructuredRequirement = z.infer<typeof StructuredRequirementSchema>;
