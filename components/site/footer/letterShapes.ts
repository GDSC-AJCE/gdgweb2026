/** Each letter is one thick line, like the bars of the mascot, with room inside for a face. All are 212 units tall. */
export interface LetterShape {
  name: string;
  path: string;
  width: number;
  /** Middle of the face, between the eyes. */
  face: [x: number, y: number];
  color: string;
  shine: string;
}

const BLUE = { color: "#0f88ff", shine: "#7cc6ff" };
const RED = { color: "#ff3319", shine: "#ff9d8a" };
const YELLOW = { color: "#ffcc00", shine: "#fff0a0" };
const GREEN = { color: "#19cc66", shine: "#86ecae" };

const G = { path: "M162 56A77 77 0 1 0 181 112H144", width: 212, face: [88, 96] as [number, number] };

export const WORDS: LetterShape[][] = [
  [
    { name: "G", ...G, ...BLUE },
    { name: "D", path: "M31 31H88A75 75 0 0 1 88 181H31Z", width: 194, face: [98, 98], ...RED },
    { name: "G", ...G, ...YELLOW },
  ],
  [
    { name: "A", path: "M31 181V98A67 67 0 0 1 165 98V181M31 146H165", width: 196, face: [98, 84], ...GREEN },
    { name: "J", path: "M146 31V123A58 58 0 0 1 31 123", width: 177, face: [88, 92], ...BLUE },
    { name: "C", path: "M160 54A77 77 0 1 0 160 158", width: 191, face: [106, 98], ...RED },
    { name: "E", path: "M146 31H31V181H146M31 106H56", width: 177, face: [118, 98], ...YELLOW },
  ],
];
