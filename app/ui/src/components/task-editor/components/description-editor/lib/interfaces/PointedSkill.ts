// The row of a task's skill menu that the arrow keys or the pointer last picked: the skill's
// name, and the /name typed (query) when it was picked, as it's picked only while that's
// still what's typed.
export interface PointedSkill {
  query: string;
  name: string;
}
