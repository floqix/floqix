import { DemoFrame } from '../demo-frame/DemoFrame';
import { DemoStage } from '../demo-stage/DemoStage';
import { FormPage } from '../form-page/FormPage';
import { SkillsSection } from '../SkillsSection';
import { TabbedSkills } from './components/TabbedSkills';

// Option C: New project and Project settings are one page, as New task is, with everything on it, and
// the skills in the Skills page's three tabs.
export function PageDemo() {
  return (
    <DemoFrame hint="Check what the project needs. The bar at the foot names what you've picked as you scroll. In Project settings, what the project has comes first.">
      {(demo) => (
        <DemoStage
          demo={demo}
          form={(draft) => (
            <FormPage demo={demo} draft={draft}>
              <SkillsSection demo={demo} draft={draft}>
                <TabbedSkills demo={demo} draft={draft} />
              </SkillsSection>
            </FormPage>
          )}
        />
      )}
    </DemoFrame>
  );
}
