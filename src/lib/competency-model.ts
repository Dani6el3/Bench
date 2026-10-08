import { z } from 'zod';
import { dayNumber } from './streak';
export const competencySchema=z.object({
 type:z.literal('competency'),id:z.string().uuid(),bench:z.string(),procedure:z.string(),version:z.string(),
 date:z.string().refine(d=>Number.isFinite(dayNumber(d))),level:z.enum(['observed','assisted','supervised','independent']),
 device:z.string().trim().min(1).max(500),setting:z.string().trim().min(1).max(500),observations:z.string().trim().min(1).max(3000),
 failures:z.string().trim().min(1).max(1500),feedback:z.string().trim().min(1).max(1500),nextAction:z.string().trim().min(1).max(1500),
 authorisation:z.string().trim().min(1).max(500),safetyConcern:z.boolean(),assessor:z.union([z.literal(''),z.string().uuid()]),
 createdAt:z.number(),
});
export type Competency=z.infer<typeof competencySchema>;
export const assessmentSchema=z.object({id:z.string().uuid(),learner_id:z.string().uuid(),assessor_id:z.string().uuid().nullable(),
 snapshot:competencySchema,status:z.enum(['pending','confirmed','reassessment']),assessor_name:z.string().nullable(),qualification:z.string().nullable(),
 review_note:z.string().nullable(),signed_at:z.string().nullable()});
export type Assessment=z.infer<typeof assessmentSchema>;
