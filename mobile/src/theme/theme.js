// Same design tokens as the web app's src/index.css and App.css, just as a
// plain JS object since React Native has no CSS custom properties.
export const colors = {
  bg: '#f6f5f1',
  ink: '#2a2822',
  panel: '#f7f6f1',
  muted: '#8a8776',
  faint: '#b0ad9e',
  border: '#edebe3',
  borderStrong: '#d8d5cb',

  clay: '#b5533c',
  clayDark: '#7a3a28',
  clayBg: '#f3e8e3',

  gold: '#8a6218',
  goldBg: '#f7eedb',

  sage: '#295640',
  sageBg: '#e4eee8',

  slate: '#3a4a5a',
  slateBg: '#e6ebee',
};

// Category color order matches src/utils/palette.js in the web app so the
// list and the edit panel always agree on which color belongs to which
// category position.
export const CATEGORY_PALETTE = ['clay', 'gold', 'sage', 'slate'];

export function categoryColor(index) {
  const key = CATEGORY_PALETTE[index % CATEGORY_PALETTE.length];
  return { fg: colors[key], bg: colors[`${key}Bg`] };
}
