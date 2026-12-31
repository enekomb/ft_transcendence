/**
 * Turns the scores into sound: `node music/composeMusic.ts <folder>` writes a WAV file for each one.
 * Every sound is calculated here, so the music has no recordings or samples made by other people.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { SCORES, type Score } from "./scores.ts";

const SAMPLE_RATE = 44100;
const EIGHTHS_PER_BAR = 8;
const PEAK_LEVEL = 0.9;
const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

interface Instrument {
  /** Volume of each harmonic: the first is the note itself. They give the instrument its colour. */
  harmonics: number[];
  volume: number;
  attackSeconds: number;
  /** Time in which the sound falls to a third while the note lasts. */
  decaySeconds: number;
  releaseSeconds: number;
  /** From -1 (left) to 1 (right). */
  pan: number;
}

const INSTRUMENTS: Record<"pad" | "arpeggio" | "bass" | "melody", Instrument> = {
  pad: {
    harmonics: [1, 0.35, 0.2, 0.08, 0.04],
    volume: 0.09,
    attackSeconds: 0.12,
    decaySeconds: 3,
    releaseSeconds: 0.5,
    pan: -0.25,
  },
  arpeggio: {
    harmonics: [1, 0, 0.3, 0, 0.12, 0, 0.05],
    volume: 0.1,
    attackSeconds: 0.004,
    decaySeconds: 0.14,
    releaseSeconds: 0.08,
    pan: 0.45,
  },
  bass: {
    harmonics: [1, 0.5, 0.25, 0.1],
    volume: 0.3,
    attackSeconds: 0.008,
    decaySeconds: 0.45,
    releaseSeconds: 0.06,
    pan: 0,
  },
  melody: {
    harmonics: [1, 0.25, 0.3, 0.08, 0.1],
    volume: 0.2,
    attackSeconds: 0.015,
    decaySeconds: 0.9,
    releaseSeconds: 0.18,
    pan: 0.1,
  },
};

/** "Bb4" to hertz. A4 is 440 Hz. */
function getFrequency(note: string): number {
  const [, letter, accidental, octave] = /^([A-G])(#|b)?(\d)$/.exec(note) ?? [];
  if (!letter) throw new Error(`Unknown note: ${note}`);
  const shift = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  const semitonesFromA4 = SEMITONES[letter] + shift - 9 + (Number(octave) - 4) * 12;
  return 440 * 2 ** (semitonesFromA4 / 12);
}

/** Two channels that work as a circle: what does not fit at the end sounds at the start, so the loop has no cut. */
class Recording {
  readonly length: number;
  readonly left: Float64Array;
  readonly right: Float64Array;

  constructor(length: number) {
    this.length = length;
    this.left = new Float64Array(length);
    this.right = new Float64Array(length);
  }

  add(position: number, value: number, pan: number): void {
    const index = position % this.length;
    this.left[index] += value * Math.min(1, 1 - pan);
    this.right[index] += value * Math.min(1, 1 + pan);
  }

  playNote(instrument: Instrument, frequency: number, startSeconds: number, seconds: number): void {
    const start = Math.round(startSeconds * SAMPLE_RATE);
    const total = Math.round((seconds + instrument.releaseSeconds) * SAMPLE_RATE);
    for (let sample = 0; sample < total; sample++) {
      const time = sample / SAMPLE_RATE;
      const attack = Math.min(1, time / instrument.attackSeconds);
      const release = Math.min(1, (seconds + instrument.releaseSeconds - time) / instrument.releaseSeconds);
      const envelope = attack * release * Math.exp(-time / instrument.decaySeconds);
      let wave = 0;
      instrument.harmonics.forEach((volume, index) => {
        if (volume) wave += volume * Math.sin(2 * Math.PI * frequency * (index + 1) * time);
      });
      this.add(start + sample, wave * envelope * instrument.volume, instrument.pan);
    }
  }

  /** A sine that falls quickly from high to low. */
  playKick(startSeconds: number): void {
    const start = Math.round(startSeconds * SAMPLE_RATE);
    let phase = 0;
    for (let sample = 0; sample < 0.25 * SAMPLE_RATE; sample++) {
      const time = sample / SAMPLE_RATE;
      phase += (2 * Math.PI * (48 + 110 * Math.exp(-time / 0.025))) / SAMPLE_RATE;
      this.add(start + sample, 0.5 * Math.sin(phase) * Math.exp(-time / 0.08), 0);
    }
  }

  /** Noise without its low sounds: long for the snare, very short for the hat. */
  playNoise(startSeconds: number, volume: number, decaySeconds: number, pan: number): void {
    const start = Math.round(startSeconds * SAMPLE_RATE);
    let previous = 0;
    for (let sample = 0; sample < decaySeconds * 6 * SAMPLE_RATE; sample++) {
      const noise = getNoise();
      const time = sample / SAMPLE_RATE;
      this.add(start + sample, (volume * (noise - previous) * Math.exp(-time / decaySeconds)) / 2, pan);
      previous = noise;
    }
  }

  /** Copies of the sound that move from one side to the other, each one quieter. */
  addEcho(delaySeconds: number): void {
    const delay = Math.round(delaySeconds * SAMPLE_RATE);
    const dry = [this.left.slice(), this.right.slice()];
    [0.22, 0.12, 0.06].forEach((volume, index) => {
      const offset = delay * (index + 1);
      const [toLeft, toRight] = index % 2 ? dry : [dry[1], dry[0]];
      for (let sample = 0; sample < this.length; sample++) {
        const position = (sample + offset) % this.length;
        this.left[position] += toLeft[sample] * volume;
        this.right[position] += toRight[sample] * volume;
      }
    });
  }

  toWav(): Buffer {
    let peak = 0;
    for (const channel of [this.left, this.right]) {
      for (const value of channel) peak = Math.max(peak, Math.abs(value));
    }
    const HEADER_BYTES = 44;
    const BYTES_PER_FRAME = 4;
    const dataBytes = this.length * BYTES_PER_FRAME;
    const wav = Buffer.alloc(HEADER_BYTES + dataBytes);
    wav.write("RIFF", 0);
    wav.writeUInt32LE(HEADER_BYTES - 8 + dataBytes, 4);
    wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16); // Size of the format block
    wav.writeUInt16LE(1, 20); // Without compression
    wav.writeUInt16LE(2, 22); // Channels
    wav.writeUInt32LE(SAMPLE_RATE, 24);
    wav.writeUInt32LE(SAMPLE_RATE * BYTES_PER_FRAME, 28);
    wav.writeUInt16LE(BYTES_PER_FRAME, 32);
    wav.writeUInt16LE(16, 34); // Bits per sample
    wav.write("data", 36);
    wav.writeUInt32LE(dataBytes, 40);
    const scale = (PEAK_LEVEL * 32767) / peak;
    for (let sample = 0; sample < this.length; sample++) {
      const position = HEADER_BYTES + sample * BYTES_PER_FRAME;
      wav.writeInt16LE(Math.round(this.left[sample] * scale), position);
      wav.writeInt16LE(Math.round(this.right[sample] * scale), position + 2);
    }
    return wav;
  }
}

let noiseState = 42;

/** From -1 to 1. Always the same series, so the same score always gives the same file. */
function getNoise(): number {
  noiseState = (Math.imul(noiseState, 1664525) + 1013904223) >>> 0;
  return noiseState / 2 ** 31 - 1;
}

function playMelody(recording: Recording, bar: string, barStart: number, eighthSeconds: number): void {
  let step = 0;
  for (const written of bar.split(" ")) {
    const [note, eighths] = written.split(":");
    const seconds = Number(eighths) * eighthSeconds;
    if (note !== "-") {
      const start = barStart + step * eighthSeconds;
      recording.playNote(INSTRUMENTS.melody, getFrequency(note), start, seconds * 0.9);
    }
    step += Number(eighths);
  }
  if (step !== EIGHTHS_PER_BAR) throw new Error(`This bar does not have ${EIGHTHS_PER_BAR} eighths: ${bar}`);
}

function playDrums(recording: Recording, score: Score, barStart: number, sixteenthSeconds: number): void {
  for (const step of score.kickSteps) recording.playKick(barStart + step * sixteenthSeconds);
  for (const step of score.snareSteps)
    recording.playNoise(barStart + step * sixteenthSeconds, 0.22, 0.06, -0.1);
  for (const step of score.hatSteps)
    recording.playNoise(barStart + step * sixteenthSeconds, 0.08, 0.015, 0.3);
}

function record(score: Score): Recording {
  const eighthSeconds = 60 / score.beatsPerMinute / 2;
  const barSeconds = eighthSeconds * EIGHTHS_PER_BAR;
  const bars = score.sections.length * score.chords.length;
  const recording = new Recording(Math.round(bars * barSeconds * SAMPLE_RATE));

  score.sections.forEach(({ layers, melody = 0 }, sectionIndex) => {
    score.chords.forEach((chord, chordIndex) => {
      const barStart = (sectionIndex * score.chords.length + chordIndex) * barSeconds;
      const [bassNote, ...chordNotes] = chord.split(" ").map(getFrequency);

      if (layers.includes("pad")) {
        for (const note of chordNotes) recording.playNote(INSTRUMENTS.pad, note, barStart, barSeconds * 0.95);
      }
      if (layers.includes("arpeggio")) {
        for (let step = 0; step < EIGHTHS_PER_BAR * 2; step++) {
          const note = chordNotes[step % chordNotes.length] * 2;
          recording.playNote(
            INSTRUMENTS.arpeggio,
            note,
            barStart + (step * eighthSeconds) / 2,
            eighthSeconds / 2,
          );
        }
      }
      if (layers.includes("bass")) {
        for (const step of score.bassSteps) {
          recording.playNote(
            INSTRUMENTS.bass,
            bassNote,
            barStart + step * eighthSeconds,
            eighthSeconds * 0.9,
          );
        }
      }
      if (layers.includes("melody")) {
        playMelody(recording, score.melodies[melody][chordIndex], barStart, eighthSeconds);
      }
      if (layers.includes("drums")) playDrums(recording, score, barStart, eighthSeconds / 2);
    });
  });

  recording.addEcho(eighthSeconds * 1.5);
  return recording;
}

const folder = process.argv[2] ?? ".";
for (const score of SCORES) {
  const file = join(folder, `${score.name}.wav`);
  writeFileSync(file, record(score).toWav());
  console.log(file);
}
