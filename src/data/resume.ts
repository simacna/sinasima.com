/**
 * Single source of truth for resume content.
 *
 * Data flow: `resume.json` is parsed and validated against the zod schema
 * below at build time (this module is imported by every page, so a schema
 * failure fails `astro build`). Pages and components import the typed
 * `resume` export; D3 islands receive slices of it as serialized props,
 * so zod never ships to the browser.
 */
import { z } from 'zod';
import raw from './resume.json';

/** "YYYY" or "YYYY-MM", or a visibly unfinished "TODO..." placeholder. */
const DateString = z
  .string()
  .regex(
    /^(\d{4}(-\d{2})?|TODO.*)$/,
    'expected YYYY, YYYY-MM, or a TODO placeholder',
  );

const ExperienceSchema = z.object({
  id: z.string(),
  org: z.string(),
  role: z.string(),
  start: DateString,
  end: DateString.nullable(),
  summary: z.string(),
  highlights: z.array(z.string()),
  skills: z.array(z.string()),
});

const EducationSchema = z.object({
  school: z.string(),
  degree: z.string(),
  start: DateString,
  end: DateString.nullable(),
});

const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  year: z.number().int().optional(),
  stack: z.array(z.string()),
  summary: z.string(),
  demo: z.string().optional(),
  repo: z.string().url().optional(),
});

const SkillSchema = z.object({
  name: z.string(),
  group: z.string(),
});

export const ResumeSchema = z.object({
  name: z.string(),
  tagline: z.string(),
  location: z.string(),
  links: z.object({
    github: z.string().url(),
    linkedin: z.string(),
    email: z.string(),
  }),
  experience: z.array(ExperienceSchema),
  education: z.array(EducationSchema),
  projects: z.array(ProjectSchema),
  skills: z.array(SkillSchema),
});

export type Resume = z.infer<typeof ResumeSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Skill = z.infer<typeof SkillSchema>;

export const resume: Resume = ResumeSchema.parse(raw);

/** True while a field still holds a "TODO" placeholder from the brief. */
export const isTodo = (value: string | null | undefined): boolean =>
  typeof value === 'string' && value.toUpperCase().startsWith('TODO');
