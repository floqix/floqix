import type { SkillReference } from '@/components/task-editor/lib/interfaces/SkillReference';
import type { ProjectCustomizations } from '@/lib/bridge';
import { CustomizationWords } from '../../lib/customizationWords';
import { McpServerPill } from './components/McpServerPill';
import { PillRow } from './components/PillRow';
import { PluginPill } from './components/PluginPill';
import { SkillPill } from './components/SkillPill';

// The names of what a task's project gives Claude (customizations), under the project, as
// the user picked from a design review: a row each for its skills, its MCP servers and its
// plugins, leaving out what it has none of, each a pill whose card says what it is. A
// skill's card adds it to the task's description, or shows it there once the description
// names it (references), through onShowSkill, with the name the description has it by.
// While another project's are loading, the rows keep their room, unseen (hidden).
//
// Its look: rows 6px apart, each 24px tall at least, in the two columns of the grid it's in.
interface CustomizationRowsProps {
  customizations: ProjectCustomizations;
  references: SkillReference[];
  hidden: boolean;
  onShowSkill: (name: string) => void;
}

export function CustomizationRows({ customizations, references, hidden, onShowSkill }: CustomizationRowsProps) {
  const { skills, mcpServers, plugins } = customizations;

  if (CustomizationWords.counts(customizations) === '') return null;

  function nameInDescription(skillName: string) {
    return references.find((reference) => reference.skill?.name === skillName)?.name;
  }

  return (
    <div className={`col-span-2 grid grid-cols-subgrid gap-y-1.5 ${hidden ? 'invisible' : ''}`}>
      <PillRow
        title="Skills"
        items={skills}
        pill={(skill) => (
          <SkillPill
            key={skill.name}
            skill={skill}
            named={nameInDescription(skill.name) !== undefined}
            onShow={() => onShowSkill(nameInDescription(skill.name) ?? skill.name)}
          />
        )}
      />
      <PillRow title="MCP servers" items={mcpServers} pill={(server) => <McpServerPill key={server.name} server={server} />} />
      <PillRow
        title="Plugins"
        items={plugins}
        pill={(plugin) => (
          <PluginPill key={`${plugin.name}@${plugin.marketplace}`} name={plugin.name} description={CustomizationWords.ofPlugin(plugin, customizations)} />
        )}
      />
    </div>
  );
}
