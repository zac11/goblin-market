import React, { useRef, useState, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
export function AmbientSound() {
  const audio = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  async function toggle() {
    if (audio.current) {
      await audio.current.close();
      audio.current = null;
      setEnabled(false);
      return;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) {
      setUnsupported(true);
      return;
    }
    try {
      const ctx = new Audio();
      await ctx.resume();
      const master = ctx.createGain();
      master.gain.value = 0.025;
      master.connect(ctx.destination);
      for (const frequency of [130.81, 196, 261.63]) {
        const oscillator = ctx.createOscillator();
        const level = ctx.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        level.gain.value = 0.25;
        oscillator.connect(level);
        level.connect(master);
        oscillator.start();
      }
      const lfo = ctx.createOscillator();
      const swell = ctx.createGain();
      lfo.frequency.value = 0.08;
      swell.gain.value = 0.008;
      lfo.connect(swell);
      swell.connect(master.gain);
      lfo.start();
      audio.current = ctx;
      setEnabled(true);
    } catch {
      setUnsupported(true);
    }
  }
  return (
    <button
      className="ambience-button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={
        enabled ? "Mute enchanted ambience" : "Enable enchanted ambience"
      }
      title={
        unsupported
          ? "Audio is unavailable in this browser"
          : enabled
            ? "Mute enchanted ambience"
            : "Play enchanted ambience"
      }
    >
      {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
      <span>
        {unsupported ? "Audio unavailable" : enabled ? "Sound on" : "Sound off"}
      </span>
    </button>
  );
}
