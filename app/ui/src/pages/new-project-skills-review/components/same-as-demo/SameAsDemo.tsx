import { SampleProjects } from '../../lib/sampleProjects';
import { DemoFrame } from '../demo-frame/DemoFrame';
import { DemoStage } from '../demo-stage/DemoStage';
import { FormPage } from '../form-page/FormPage';
import { SkillsSection } from '../SkillsSection';
import { StartingSkills } from './components/StartingSkills';

// Option G: a page that asks which of your projects this one is like, and starts it with the same
// skills, for you to change in a field under that. A new project starts with those of the project you
// made last.
export function SameAsDemo() {
  return (
    <DemoFrame hint="Pick another project to start with its skills, and then change them in the field." newProjectPicks={SampleProjects.STOREFRONT.picks}>
      {(demo) => (
        <DemoStage
          demo={demo}
          form={(draft) => (
            <FormPage demo={demo} draft={draft}>
              <SkillsSection demo={demo} draft={draft}>
                <StartingSkills demo={demo} draft={draft} />
              </SkillsSection>
            </FormPage>
          )}
        />
      )}
    </DemoFrame>
  );
}
