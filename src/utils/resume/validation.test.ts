import { describe, expect, it } from "vite-plus/test";

import { type ResumeData, defaultResumeData } from "@/schema/resume/data";

import { validateResumeBeforePublish } from "./validation";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function freshResume(): ResumeData {
  return structuredClone(defaultResumeData);
}

function createValidResume(): ResumeData {
  const resume = freshResume();
  resume.basics.name = "John Doe";
  resume.basics.email = "john@example.com";
  resume.sections.experience.items = [
    {
      id: "exp-1",
      hidden: false,
      company: "Acme Corp",
      position: "Software Engineer",
      location: "",
      period: "",
      website: { url: "", label: "" },
      description: "",
      roles: [],
    },
  ];
  return resume;
}

// ---------------------------------------------------------------------------
// validateResumeBeforePublish
// ---------------------------------------------------------------------------

describe("validateResumeBeforePublish", () => {
  describe("name validation", () => {
    it("fails when name is empty", () => {
      const resume = createValidResume();
      resume.basics.name = "";

      const result = validateResumeBeforePublish(resume);

      expect(result.isValid).toBe(false);
      expect(result.issues).toHaveLength(1);
      expect(result.issues[0].id).toBe("name-missing");
      expect(result.issues[0].section).toBe("basics");
    });

    it("fails when name is only whitespace", () => {
      const resume = createValidResume();
      resume.basics.name = "   ";

      const result = validateResumeBeforePublish(resume);

      expect(result.isValid).toBe(false);
      expect(result.issues[0].id).toBe("name-missing");
    });

    it("passes when name is present", () => {
      const resume = createValidResume();
      resume.basics.name = "Jane Smith";

      const result = validateResumeBeforePublish(resume);

      const nameIssue = result.issues.find((i) => i.id === "name-missing");
      expect(nameIssue).toBeUndefined();
    });
  });

  describe("email validation", () => {
    it("fails when email is empty", () => {
      const resume = createValidResume();
      resume.basics.email = "";

      const result = validateResumeBeforePublish(resume);

      expect(result.isValid).toBe(false);
      const emailIssue = result.issues.find((i) => i.id === "email-missing");
      expect(emailIssue).toBeDefined();
      expect(emailIssue?.section).toBe("basics");
    });

    it("fails when email is only whitespace", () => {
      const resume = createValidResume();
      resume.basics.email = "  \t  ";

      const result = validateResumeBeforePublish(resume);

      const emailIssue = result.issues.find((i) => i.id === "email-missing");
      expect(emailIssue).toBeDefined();
    });

    it("passes when email is present", () => {
      const resume = createValidResume();
      resume.basics.email = "jane@example.org";

      const result = validateResumeBeforePublish(resume);

      const emailIssue = result.issues.find((i) => i.id === "email-missing");
      expect(emailIssue).toBeUndefined();
    });
  });

  describe("experience validation", () => {
    it("fails when no experiences exist", () => {
      const resume = createValidResume();
      resume.sections.experience.items = [];

      const result = validateResumeBeforePublish(resume);

      expect(result.isValid).toBe(false);
      const expIssue = result.issues.find((i) => i.id === "experience-missing");
      expect(expIssue).toBeDefined();
      expect(expIssue?.section).toBe("experience");
    });

    it("fails when experience has no company", () => {
      const resume = createValidResume();
      resume.sections.experience.items = [
        {
          id: "exp-1",
          hidden: false,
          company: "",
          position: "Software Engineer",
          location: "",
          period: "",
          website: { url: "", label: "" },
          description: "",
          roles: [],
        },
      ];

      const result = validateResumeBeforePublish(resume);

      const expIssue = result.issues.find((i) => i.id === "experience-missing");
      expect(expIssue).toBeDefined();
    });

    it("fails when experience has no position", () => {
      const resume = createValidResume();
      resume.sections.experience.items = [
        {
          id: "exp-1",
          hidden: false,
          company: "Acme Corp",
          position: "",
          location: "",
          period: "",
          website: { url: "", label: "" },
          description: "",
          roles: [],
        },
      ];

      const result = validateResumeBeforePublish(resume);

      const expIssue = result.issues.find((i) => i.id === "experience-missing");
      expect(expIssue).toBeDefined();
    });

    it("fails when experience has only whitespace company", () => {
      const resume = createValidResume();
      resume.sections.experience.items = [
        {
          id: "exp-1",
          hidden: false,
          company: "   ",
          position: "Software Engineer",
          location: "",
          period: "",
          website: { url: "", label: "" },
          description: "",
          roles: [],
        },
      ];

      const result = validateResumeBeforePublish(resume);

      const expIssue = result.issues.find((i) => i.id === "experience-missing");
      expect(expIssue).toBeDefined();
    });

    it("fails when all experiences are hidden", () => {
      const resume = createValidResume();
      resume.sections.experience.items = [
        {
          id: "exp-1",
          hidden: true,
          company: "Acme Corp",
          position: "Software Engineer",
          location: "",
          period: "",
          website: { url: "", label: "" },
          description: "",
          roles: [],
        },
      ];

      const result = validateResumeBeforePublish(resume);

      const expIssue = result.issues.find((i) => i.id === "experience-missing");
      expect(expIssue).toBeDefined();
    });

    it("passes when at least one visible experience has both company and position", () => {
      const resume = createValidResume();
      resume.sections.experience.items = [
        {
          id: "exp-1",
          hidden: false,
          company: "Acme Corp",
          position: "Software Engineer",
          location: "",
          period: "",
          website: { url: "", label: "" },
          description: "",
          roles: [],
        },
      ];

      const result = validateResumeBeforePublish(resume);

      const expIssue = result.issues.find((i) => i.id === "experience-missing");
      expect(expIssue).toBeUndefined();
    });

    it("ignores hidden experiences when checking validity", () => {
      const resume = createValidResume();
      resume.sections.experience.items = [
        {
          id: "exp-1",
          hidden: true,
          company: "Old Job",
          position: "Intern",
          location: "",
          period: "",
          website: { url: "", label: "" },
          description: "",
          roles: [],
        },
        {
          id: "exp-2",
          hidden: false,
          company: "Current Job",
          position: "Senior Engineer",
          location: "",
          period: "",
          website: { url: "", label: "" },
          description: "",
          roles: [],
        },
      ];

      const result = validateResumeBeforePublish(resume);

      const expIssue = result.issues.find((i) => i.id === "experience-missing");
      expect(expIssue).toBeUndefined();
    });
  });

  describe("combined validation", () => {
    it("returns multiple issues when multiple fields are missing", () => {
      const resume = freshResume();
      resume.basics.name = "";
      resume.basics.email = "";
      resume.sections.experience.items = [];

      const result = validateResumeBeforePublish(resume);

      expect(result.isValid).toBe(false);
      expect(result.issues).toHaveLength(3);
      expect(result.issues.map((i) => i.id)).toContain("name-missing");
      expect(result.issues.map((i) => i.id)).toContain("email-missing");
      expect(result.issues.map((i) => i.id)).toContain("experience-missing");
    });

    it("returns isValid=true when all required fields are present", () => {
      const resume = createValidResume();

      const result = validateResumeBeforePublish(resume);

      expect(result.isValid).toBe(true);
      expect(result.issues).toHaveLength(0);
    });

    it("does not mutate the original resume data", () => {
      const resume = createValidResume();
      const originalName = resume.basics.name;
      const originalEmail = resume.basics.email;
      const originalExpCount = resume.sections.experience.items.length;

      validateResumeBeforePublish(resume);

      expect(resume.basics.name).toBe(originalName);
      expect(resume.basics.email).toBe(originalEmail);
      expect(resume.sections.experience.items.length).toBe(originalExpCount);
    });
  });
});
