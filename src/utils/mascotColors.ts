// Country-based color themes for the bottom navigation
export interface MascotColorTheme {
  border: string;     // top border gradient
  wave: string;       // wave stroke color
  activeGradient: string; // active icon bg
  accentText: string; // center label color
  shadow: string;     // center icon shadow
}

const themes: Record<string, MascotColorTheme> = {
  // Geral - gold/amber (default)
  robot:      { border: 'via-amber-500/50', wave: 'stroke-amber-500/30', activeGradient: 'from-amber-500 to-yellow-500', accentText: 'text-amber-400', shadow: 'shadow-amber-500/30' },
  ball:       { border: 'via-amber-500/50', wave: 'stroke-amber-500/30', activeGradient: 'from-amber-500 to-yellow-500', accentText: 'text-amber-400', shadow: 'shadow-amber-500/30' },
  trophy:     { border: 'via-amber-500/50', wave: 'stroke-amber-500/30', activeGradient: 'from-amber-500 to-yellow-500', accentText: 'text-amber-400', shadow: 'shadow-amber-500/30' },
  goalkeeper: { border: 'via-amber-500/50', wave: 'stroke-amber-500/30', activeGradient: 'from-amber-500 to-yellow-500', accentText: 'text-amber-400', shadow: 'shadow-amber-500/30' },
  referee:    { border: 'via-amber-500/50', wave: 'stroke-amber-500/30', activeGradient: 'from-amber-500 to-yellow-500', accentText: 'text-amber-400', shadow: 'shadow-amber-500/30' },
  boot:       { border: 'via-amber-500/50', wave: 'stroke-amber-500/30', activeGradient: 'from-amber-500 to-yellow-500', accentText: 'text-amber-400', shadow: 'shadow-amber-500/30' },
  whistle:    { border: 'via-amber-500/50', wave: 'stroke-amber-500/30', activeGradient: 'from-amber-500 to-yellow-500', accentText: 'text-amber-400', shadow: 'shadow-amber-500/30' },

  // Américas
  brazil:     { border: 'via-green-500/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-green-500 to-yellow-500', accentText: 'text-yellow-400', shadow: 'shadow-green-500/30' },
  usa:        { border: 'via-blue-500/50', wave: 'stroke-red-500/30', activeGradient: 'from-blue-600 to-red-500', accentText: 'text-blue-400', shadow: 'shadow-blue-500/30' },
  mexico:     { border: 'via-green-600/50', wave: 'stroke-red-500/30', activeGradient: 'from-green-600 to-red-500', accentText: 'text-green-400', shadow: 'shadow-green-500/30' },
  canada:     { border: 'via-red-500/50', wave: 'stroke-red-400/30', activeGradient: 'from-red-500 to-red-400', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  argentina:  { border: 'via-sky-400/50', wave: 'stroke-sky-300/30', activeGradient: 'from-sky-400 to-sky-200', accentText: 'text-sky-300', shadow: 'shadow-sky-400/30' },
  colombia:   { border: 'via-yellow-500/50', wave: 'stroke-blue-500/30', activeGradient: 'from-yellow-500 to-blue-600', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },
  uruguay:    { border: 'via-sky-500/50', wave: 'stroke-sky-400/30', activeGradient: 'from-sky-500 to-sky-300', accentText: 'text-sky-400', shadow: 'shadow-sky-500/30' },
  chile:      { border: 'via-red-600/50', wave: 'stroke-blue-500/30', activeGradient: 'from-red-600 to-blue-600', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  ecuador:    { border: 'via-yellow-500/50', wave: 'stroke-blue-600/30', activeGradient: 'from-yellow-500 to-blue-600', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },
  paraguay:   { border: 'via-red-500/50', wave: 'stroke-blue-500/30', activeGradient: 'from-red-500 to-blue-600', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  venezuela:  { border: 'via-yellow-500/50', wave: 'stroke-red-500/30', activeGradient: 'from-yellow-500 to-red-500', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },
  bolivia:    { border: 'via-green-500/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-red-500 to-green-500', accentText: 'text-yellow-400', shadow: 'shadow-green-500/30' },
  costarica:  { border: 'via-blue-500/50', wave: 'stroke-red-500/30', activeGradient: 'from-blue-500 to-red-500', accentText: 'text-blue-400', shadow: 'shadow-blue-500/30' },
  panama:     { border: 'via-red-500/50', wave: 'stroke-blue-500/30', activeGradient: 'from-red-500 to-blue-500', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  honduras:   { border: 'via-blue-500/50', wave: 'stroke-blue-400/30', activeGradient: 'from-blue-500 to-blue-300', accentText: 'text-blue-400', shadow: 'shadow-blue-500/30' },
  jamaica:    { border: 'via-yellow-500/50', wave: 'stroke-green-500/30', activeGradient: 'from-yellow-500 to-green-600', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },

  // Europa
  france:      { border: 'via-blue-600/50', wave: 'stroke-red-500/30', activeGradient: 'from-blue-600 to-red-500', accentText: 'text-blue-400', shadow: 'shadow-blue-500/30' },
  england:     { border: 'via-red-500/50', wave: 'stroke-red-400/30', activeGradient: 'from-red-500 to-red-400', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  germany:     { border: 'via-yellow-500/50', wave: 'stroke-red-500/30', activeGradient: 'from-yellow-500 to-red-500', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },
  spain:       { border: 'via-red-600/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-red-600 to-yellow-500', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  portugal:    { border: 'via-green-600/50', wave: 'stroke-red-500/30', activeGradient: 'from-green-600 to-red-500', accentText: 'text-green-400', shadow: 'shadow-green-500/30' },
  italy:       { border: 'via-blue-600/50', wave: 'stroke-green-500/30', activeGradient: 'from-blue-600 to-green-500', accentText: 'text-blue-400', shadow: 'shadow-blue-500/30' },
  netherlands: { border: 'via-orange-500/50', wave: 'stroke-orange-400/30', activeGradient: 'from-orange-500 to-orange-400', accentText: 'text-orange-400', shadow: 'shadow-orange-500/30' },
  belgium:     { border: 'via-red-500/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-red-500 to-yellow-500', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  croatia:     { border: 'via-red-500/50', wave: 'stroke-blue-500/30', activeGradient: 'from-red-500 to-blue-500', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  serbia:      { border: 'via-red-600/50', wave: 'stroke-blue-600/30', activeGradient: 'from-red-600 to-blue-600', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  switzerland: { border: 'via-red-600/50', wave: 'stroke-red-400/30', activeGradient: 'from-red-600 to-red-400', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  poland:      { border: 'via-red-500/50', wave: 'stroke-red-300/30', activeGradient: 'from-red-500 to-red-300', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  denmark:     { border: 'via-red-600/50', wave: 'stroke-red-500/30', activeGradient: 'from-red-600 to-red-400', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  turkey:      { border: 'via-red-600/50', wave: 'stroke-red-400/30', activeGradient: 'from-red-600 to-red-400', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  austria:     { border: 'via-red-600/50', wave: 'stroke-red-400/30', activeGradient: 'from-red-600 to-red-400', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  sweden:      { border: 'via-blue-600/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-blue-600 to-yellow-500', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },
  ukraine:     { border: 'via-blue-500/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-blue-500 to-yellow-400', accentText: 'text-yellow-400', shadow: 'shadow-blue-500/30' },

  // África
  morocco:     { border: 'via-red-600/50', wave: 'stroke-green-500/30', activeGradient: 'from-red-600 to-green-600', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  senegal:     { border: 'via-green-600/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-green-600 to-yellow-500', accentText: 'text-green-400', shadow: 'shadow-green-500/30' },
  nigeria:     { border: 'via-green-600/50', wave: 'stroke-green-400/30', activeGradient: 'from-green-600 to-green-400', accentText: 'text-green-400', shadow: 'shadow-green-500/30' },
  egypt:       { border: 'via-red-500/50', wave: 'stroke-yellow-500/30', activeGradient: 'from-red-500 to-yellow-500', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  ghana:       { border: 'via-yellow-500/50', wave: 'stroke-green-500/30', activeGradient: 'from-yellow-500 to-green-500', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },
  cameroon:    { border: 'via-green-600/50', wave: 'stroke-red-500/30', activeGradient: 'from-green-600 to-red-500', accentText: 'text-green-400', shadow: 'shadow-green-500/30' },
  tunisia:     { border: 'via-red-600/50', wave: 'stroke-red-400/30', activeGradient: 'from-red-600 to-red-400', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  ivorycoast:  { border: 'via-orange-500/50', wave: 'stroke-green-500/30', activeGradient: 'from-orange-500 to-green-500', accentText: 'text-orange-400', shadow: 'shadow-orange-500/30' },

  // Ásia & Oceania
  japan:       { border: 'via-red-500/50', wave: 'stroke-red-400/30', activeGradient: 'from-red-500 to-red-300', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  southkorea:  { border: 'via-red-500/50', wave: 'stroke-blue-500/30', activeGradient: 'from-red-500 to-blue-500', accentText: 'text-red-400', shadow: 'shadow-red-500/30' },
  saudiarabia: { border: 'via-green-600/50', wave: 'stroke-green-400/30', activeGradient: 'from-green-600 to-green-400', accentText: 'text-green-400', shadow: 'shadow-green-500/30' },
  iran:        { border: 'via-green-600/50', wave: 'stroke-red-500/30', activeGradient: 'from-green-600 to-red-500', accentText: 'text-green-400', shadow: 'shadow-green-500/30' },
  qatar:       { border: 'via-rose-700/50', wave: 'stroke-rose-500/30', activeGradient: 'from-rose-700 to-rose-500', accentText: 'text-rose-400', shadow: 'shadow-rose-500/30' },
  australia:   { border: 'via-yellow-500/50', wave: 'stroke-green-500/30', activeGradient: 'from-yellow-500 to-green-500', accentText: 'text-yellow-400', shadow: 'shadow-yellow-500/30' },
  newzealand:  { border: 'via-blue-600/50', wave: 'stroke-blue-400/30', activeGradient: 'from-blue-600 to-blue-400', accentText: 'text-blue-400', shadow: 'shadow-blue-500/30' },
};

const defaultTheme: MascotColorTheme = themes.robot;

export const getMascotTheme = (mascotId: string): MascotColorTheme => {
  return themes[mascotId] || defaultTheme;
};
