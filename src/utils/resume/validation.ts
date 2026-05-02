import { t } from "@lingui/core/macro";

import type { ResumeData } from "@/schema/resume/data";
import type { LeftSidebarSection } from "@/utils/resume/section";

export type ValidationIssue = {
  id: string;
  message: string;
  section: LeftSidebarSection;
  field?: string;
};

export type ValidationResult = {
  isValid: boolean;
  issues: ValidationIssue[];
};

export function validateResumeBeforePublish(data: ResumeData): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!data.basics.name.trim()) {
    issues.push({
      id: "name-missing",
      message: t`Name is required`,
      section: "basics",
      field: "name",
    });
  }

  if (!data.basics.email.trim()) {
    issues.push({
      id: "email-missing",
      message: t`Email is required`,
      section: "basics",
      field: "email",
    });
  }

  const hasValidExperience = data.sections.experience.items.some(
    (item) => !item.hidden && item.company.trim() && item.position.trim(),
  );

  if (!hasValidExperience) {
    issues.push({
      id: "experience-missing",
      message: t`At least one experience with company and position is required`,
      section: "experience",
    });
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
}
