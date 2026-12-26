// A long file of made-up recipes, and what one edit that Claude makes everywhere in it changes:
// the name of a field that every recipe has. It stands for the longest changes Claude asks to
// make.
export class SampleRecipes {
  private static readonly COUNT = 916;

  private static readonly DISHES = [
    'Lentil soup',
    'Leek and potato pie',
    'Tomato risotto',
    'Baked aubergine',
    'Chickpea stew',
    'Mushroom noodles',
    'Pumpkin curry',
    'Bean chilli',
    'Spinach omelette',
    'Fish pie',
    'Barley salad',
    'Roast cauliflower',
    'Pea and mint pasta',
  ];
  private static readonly SIDES = ['lemon', 'brown rice', 'flatbread', 'walnuts', 'yoghurt', 'pickled onions', 'green beans', 'dill', 'roast carrots', 'soda bread', 'chilli oil'];
  private static readonly SEASONS = ['winter', 'spring', 'summer', 'autumn'];

  // The change as a unified diff's one hunk: the recipes are so close together that the
  // unchanged lines around each change reach the next.
  static renamePatch() {
    const lines = [' [', ...Array.from({ length: SampleRecipes.COUNT }, (_, index) => SampleRecipes.recipe(index)).flat(), ' ]'];
    const first = lines.findIndex((line) => !line.startsWith(' ')) - 3;
    const shown = lines.slice(first);
    const length = shown.filter((line) => !line.startsWith('+')).length;
    return [`@@ -${first + 1},${length} +${first + 1},${length} @@`, ...shown].join('\n');
  }

  // One recipe's lines in the diff, by its index in the file.
  private static recipe(index: number) {
    const dish = SampleRecipes.DISHES[index % SampleRecipes.DISHES.length];
    const side = SampleRecipes.SIDES[index % SampleRecipes.SIDES.length];
    const minutes = 15 + ((index * 7) % 12) * 5;
    return [
      '   {',
      `     "id": "r${String(index + 1).padStart(4, '0')}",`,
      `     "name": "${dish} with ${side}",`,
      `     "servings": ${2 + (index % 3) * 2},`,
      `-    "minutes": ${minutes},`,
      `+    "cookingMinutes": ${minutes},`,
      `     "season": "${SampleRecipes.SEASONS[index % SampleRecipes.SEASONS.length]}"`,
      index === SampleRecipes.COUNT - 1 ? '   }' : '   },',
    ];
  }
}
