/** What sounds in a section. The bass and the melody have one note at a time, the others several. */
export type Layer = "pad" | "arpeggio" | "bass" | "melody" | "drums";

export interface Section {
  layers: Layer[];
  /** Which of the melodies of the score sounds, if the section has that layer. */
  melody?: number;
}

/**
 * Every section lasts as many bars as there are chords. Bars have four beats and are written in
 * eighth notes: "E4:3 G4:5" is an E for three eighths and a G for five. "-" is a silence.
 */
export interface Score {
  name: string;
  beatsPerMinute: number;
  /** One chord for each bar, from its lowest note to its highest. */
  chords: string[];
  /** Eighth notes of the bar in which the bass plays the lowest note of the chord. */
  bassSteps: number[];
  /** Sixteenth notes of the bar in which each drum sounds. */
  kickSteps: number[];
  snareSteps: number[];
  hatSteps: number[];
  /** One text for each bar. */
  melodies: string[][];
  sections: Section[];
}

/** Slow and quiet, for reading the code. */
const nightShift: Score = {
  name: "night-shift",
  beatsPerMinute: 80,
  chords: [
    "D3 A3 C4 E4 F4",
    "G2 F3 B3 D4",
    "C3 G3 B3 E4",
    "A2 G3 C4 E4",
    "D3 A3 C4 F4",
    "Bb2 F3 A3 D4",
    "F2 E3 A3 C4",
    "A2 G3 C#4 E4",
  ],
  bassSteps: [0, 3, 5],
  kickSteps: [0, 7, 10],
  snareSteps: [4, 12],
  hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
  melodies: [
    [
      "F4:3 E4:1 D4:2 A4:2",
      "B4:3 A4:1 G4:4",
      "E4:2 G4:2 B4:3 G4:1",
      "A4:6 -:2",
      "D5:3 C5:1 A4:2 F4:2",
      "D4:2 F4:2 A4:3 Bb4:1",
      "C5:4 A4:2 F4:2",
      "E4:3 G4:1 C#5:2 E4:2",
    ],
    [
      "A4:6 F4:2",
      "G4:4 D4:4",
      "E4:3 D4:1 E4:4",
      "C4:4 E4:4",
      "F4:6 A4:2",
      "Bb4:4 A4:2 F4:2",
      "G4:4 E4:4",
      "C#4:6 -:2",
    ],
  ],
  sections: [
    { layers: ["pad", "bass"] },
    { layers: ["pad", "bass", "drums", "melody"], melody: 0 },
    { layers: ["pad", "bass", "drums", "melody", "arpeggio"], melody: 1 },
  ],
};

/** Fast and cheerful, like an old arcade. */
const longRally: Score = {
  name: "long-rally",
  beatsPerMinute: 128,
  chords: [
    "E3 G3 B3 E4",
    "C3 G3 C4 E4",
    "G2 G3 B3 D4",
    "D3 F#3 A3 D4",
    "E3 G3 B3 E4",
    "C3 G3 C4 E4",
    "A2 A3 C4 E4",
    "B2 F#3 B3 D#4",
  ],
  bassSteps: [0, 2, 3, 5, 6],
  kickSteps: [0, 4, 8, 12],
  snareSteps: [4, 12],
  hatSteps: [2, 6, 10, 14],
  melodies: [
    [
      "E5:1 B4:1 G4:1 B4:1 E5:2 F#5:2",
      "G5:3 E5:1 C5:2 E5:2",
      "D5:1 B4:1 G4:1 B4:1 D5:2 G5:2",
      "F#5:3 E5:1 D5:4",
      "B4:1 E5:1 G5:1 E5:1 B5:2 G5:2",
      "E5:3 G5:1 C5:4",
      "A4:1 C5:1 E5:1 C5:1 A5:2 E5:2",
      "D#5:3 F#5:1 B4:4",
    ],
    [
      "G4:4 F#4:2 E4:2",
      "C5:4 B4:2 G4:2",
      "D5:4 B4:2 G4:2",
      "A4:6 F#4:2",
      "E4:2 G4:2 B4:4",
      "C5:2 B4:2 G4:4",
      "A4:2 C5:2 E5:4",
      "D#5:4 B4:4",
    ],
  ],
  sections: [
    { layers: ["arpeggio", "bass"] },
    { layers: ["arpeggio", "bass", "drums", "melody"], melody: 0 },
    { layers: ["pad", "bass", "drums", "melody"], melody: 1 },
    { layers: ["arpeggio", "pad", "bass", "drums", "melody"], melody: 0 },
  ],
};

/** Tense, with a constant pulse, for the last points. */
const matchPoint: Score = {
  name: "match-point",
  beatsPerMinute: 104,
  chords: [
    "C3 G3 C4 Eb4",
    "Ab2 Ab3 C4 Eb4",
    "Eb3 G3 Bb3 Eb4",
    "Bb2 F3 Bb3 D4",
    "F2 F3 Ab3 C4",
    "Ab2 Ab3 C4 Eb4",
    "C3 G3 C4 Eb4",
    "G2 G3 B3 D4",
  ],
  bassSteps: [0, 1, 2, 3, 4, 5, 6, 7],
  kickSteps: [0, 8, 10],
  snareSteps: [4, 12],
  hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
  melodies: [
    [
      "G4:4 Eb5:3 D5:1",
      "C5:6 Ab4:2",
      "Bb4:4 G4:2 Bb4:2",
      "F5:3 D5:1 Bb4:4",
      "Ab4:2 C5:2 F5:4",
      "Eb5:3 C5:1 Ab4:4",
      "G4:2 C5:2 Eb5:2 G5:2",
      "D5:4 B4:4",
    ],
    [
      "C5:2 D5:2 Eb5:4",
      "Eb5:2 C5:2 Ab4:4",
      "G4:2 Bb4:2 Eb5:4",
      "D5:6 -:2",
      "F5:4 C5:2 Ab4:2",
      "Ab4:2 C5:2 Eb5:4",
      "G5:4 Eb5:2 C5:2",
      "B4:4 D5:4",
    ],
  ],
  sections: [
    { layers: ["pad", "bass"] },
    { layers: ["pad", "bass", "drums", "melody"], melody: 0 },
    { layers: ["pad", "arpeggio", "bass", "drums"] },
    { layers: ["pad", "arpeggio", "bass", "drums", "melody"], melody: 1 },
  ],
};

export const SCORES = [nightShift, longRally, matchPoint];
