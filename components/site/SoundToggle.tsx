"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundOn, onSoundChange, playSound, setSoundOn, unlockSound } from "@/lib/sound";

const CONTROLS = "a, button, [role='menuitem']";
const TOYS = ".block-tile, [data-piece], .site-mascot button";
const MAKES_ITS_OWN = "[data-sound='own']";

/** Gives every control on the public site its sounds, and a button to turn them off. */
export default function SoundToggle() {
  const isOn = useSyncExternalStore(onSoundChange, isSoundOn, () => true);

  useEffect(() => {
    const press = (event: PointerEvent) => {
      const target = event.target as Element;
      if (target.closest(TOYS)) playSound("pop");
      else if (target.closest(CONTROLS) && !target.closest(MAKES_ITS_OWN)) playSound("tap");
    };
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const control = (event.target as Element).closest(CONTROLS);
      if (!control || control.matches(TOYS) || control.contains(event.relatedTarget as Node | null)) return;
      playSound("tick");
    };
    const unlockers = ["pointerdown", "pointerup", "keydown"] as const;
    unlockers.forEach((type) => document.addEventListener(type, unlockSound, { passive: true }));
    document.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("pointerover", hover, { passive: true });
    return () => {
      unlockers.forEach((type) => document.removeEventListener(type, unlockSound));
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("pointerover", hover);
    };
  }, []);

  const Icon = isOn ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      data-sound="own"
      onClick={() => setSoundOn(!isOn)}
      aria-pressed={isOn}
      aria-label="Sound"
      title={isOn ? "Sound on" : "Sound off"}
      className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-site-ink transition-colors hover:bg-site-ink/5 focus-visible:outline-2 focus-visible:outline-g-blue"
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
