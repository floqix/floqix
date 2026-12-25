import { SettingsDemo } from '../settings-demo/SettingsDemo';
import { NoteSetting } from './components/NoteSetting';

// Option D: a note in the setting's place, with a button.
export function NoteDemo() {
  return <SettingsDemo Setting={NoteSetting} />;
}
