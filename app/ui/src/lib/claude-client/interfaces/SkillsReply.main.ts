// claude's answer to reload_skills, which has it load its skills again, with the field the app
// reads: the skills that loaded (skills), read with care, as nothing promises their shape.
export interface SkillsReply {
  skills?: unknown;
}
