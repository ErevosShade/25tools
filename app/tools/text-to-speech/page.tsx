"use client";

import { useState, useEffect } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const guide = {
  slug: "text-to-speech",
  steps: [
    "Paste or type the text you want to hear.",
    "Select a voice, speaking rate, and pitch.",
    "Click Speak to listen directly in your browser.",
  ],
  benefit: "Listen to a draft while proofreading. Slowing down a paragraph can make repeated words or awkward transitions easier to hear.",
  questions: [
    ["Why are different voices available on another device?", "The browser supplies the voices available through its speech service."],
    ["What is the difference between pitch and rate?", "Pitch changes how high the voice sounds. Rate changes speaking speed."],
    ["How do I hear my edits?", "Stop the current reading, edit the text and press Speak again."],
    ["Why is there no sound?", "Check device volume, choose an available voice and try a short sentence."],
    ["Can I download the narration?", "This panel provides playback controls only. It does not export an audio file."],
  ],
  related: ["word-counter", "word-frequency-counter", "readability-checker", "lorem-ipsum", "whitespace-cleaner", "case-converter", "find-and-replace"],
} satisfies ToolGuide;

export default function TextToSpeechPage() {
  const [text, setText] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoice) {
        const defaultVoice = list.find((v) => v.default) ?? list[0];
        setSelectedVoice(defaultVoice.name);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [selectedVoice]);

  const handleSpeak = () => {
    if (!text.trim() || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find((v) => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleStop = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <ToolPageWrapper
      toolName="Text to Speech"
      description="Hear a passage read aloud with the voices available in your browser. Adjust speed and pitch as you listen."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="tts-voice" className="text-[13px] font-[500] text-[#0A0A0A]">
              Voice
            </label>
            <select
              id="tts-voice"
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full px-3 py-2 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] text-[13px] text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A]"
            >
              {voices.length === 0 ? (
                <option value="">Default browser voice</option>
              ) : (
                voices.map((v) => (
                  <option key={`${v.name}-${v.lang}`} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tts-rate" className="text-[13px] font-[500] text-[#0A0A0A]">
              Rate: {rate.toFixed(1)}x
            </label>
            <input
              id="tts-rate"
              type="range"
              min={0.5}
              max={2}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full accent-[#0A0A0A] mt-2"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tts-pitch" className="text-[13px] font-[500] text-[#0A0A0A]">
              Pitch: {pitch.toFixed(1)}
            </label>
            <input
              id="tts-pitch"
              type="range"
              min={0.5}
              max={2}
              step={0.1}
              value={pitch}
              onChange={(e) => setPitch(Number(e.target.value))}
              className="w-full accent-[#0A0A0A] mt-2"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="tts-text" className="text-[13px] font-[500] text-[#0A0A0A]">
              Text to read
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setText(
                    "Welcome to GriffinKit. Adjust the voice, speaking rate, and pitch above, then press Speak to listen."
                  )
                }
                className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100"
              >
                Sample
              </button>
              {text && (
                <button
                  type="button"
                  onClick={() => {
                    handleStop();
                    setText("");
                  }}
                  className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 hover:no-underline transition-colors duration-100"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            id="tts-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type text to read aloud..."
            className={cn(
              "w-full h-56 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
              "bg-[#F5F5F5] text-[14px] text-[#0A0A0A] leading-relaxed",
              "placeholder:text-[#9B9B9B] resize-y outline-none",
              "focus:bg-white focus:border-[#0A0A0A]"
            )}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSpeak}
            disabled={!text.trim()}
            className="px-4 py-2 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-40 transition-colors"
          >
            {speaking ? "Restart" : "Speak"}
          </button>
          <button
            type="button"
            onClick={handleStop}
            disabled={!speaking}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] text-[#0A0A0A] text-[13px] font-[500] hover:bg-white disabled:opacity-40 transition-colors"
          >
            Stop
          </button>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
