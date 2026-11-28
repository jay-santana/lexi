import { useState, useEffect, useRef, useCallback } from "react";

function getWordRanges(sentence) {
  const ranges = [];
  const regex = /\S+/g;
  let match;
  let index = 0;
  while ((match = regex.exec(sentence)) !== null) {
    ranges.push({
      index,
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
    index += 1;
  }
  return ranges;
}

export function useTextToSpeech(sentences = []) {
  const isSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined";

  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState("");
  const [rate, setRate] = useState(1);
  const [status, setStatus] = useState("idle"); // "idle" | "playing" | "paused"
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(1);
  const [activeWordIndex, setActiveWordIndex] = useState(2);

  const isPlayingRef = useRef(false);
  const fallbackTimerRef = useRef(null);
  const boundaryFiredRef = useRef(false);
  const sentencesRef = useRef(sentences);
  const rateRef = useRef(rate);
  const voiceURIRef = useRef(selectedVoiceURI);
  const voicesRef = useRef(voices);

  sentencesRef.current = sentences;
  rateRef.current = rate;
  voiceURIRef.current = selectedVoiceURI;
  voicesRef.current = voices;

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices() || [];
      const sorted = [...available].sort((a, b) => {
        const aPt = a.lang?.toLowerCase().startsWith("pt") ? 0 : 1;
        const bPt = b.lang?.toLowerCase().startsWith("pt") ? 0 : 1;
        if (aPt !== bPt) return aPt - bPt;
        return a.name.localeCompare(b.name);
      });
      setVoices(sorted);

      if (sorted.length > 0 && !voiceURIRef.current) {
        const ptBr = sorted.find((v) =>
          v.lang?.toLowerCase().includes("pt-br")
        );
        const ptAny = sorted.find((v) =>
          v.lang?.toLowerCase().startsWith("pt")
        );
        const defaultVoice = ptBr || ptAny || sorted[0];
        setSelectedVoiceURI(defaultVoice.voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    isPlayingRef.current = false;
    clearFallbackTimer();
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
  }, [isSupported, clearFallbackTimer]);

  const speakSentence = useCallback(
    (sentenceIdx) => {
      if (!isSupported) return;
      const list = sentencesRef.current;
      if (!list || sentenceIdx >= list.length) {
        isPlayingRef.current = false;
        clearFallbackTimer();
        setStatus("idle");
        return;
      }

      clearFallbackTimer();
      window.speechSynthesis.cancel();

      const text = list[sentenceIdx];
      const wordRanges = getWordRanges(text);
      const utterance = new window.SpeechSynthesisUtterance(text);

      utterance.lang = "pt-BR";
      utterance.rate = rateRef.current;

      const chosenVoice = voicesRef.current.find(
        (v) => v.voiceURI === voiceURIRef.current
      );
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      }

      boundaryFiredRef.current = false;
      setActiveSentenceIndex(sentenceIdx);
      setActiveWordIndex(0);

      utterance.onboundary = (event) => {
        if (event.name === "word" || typeof event.charIndex === "number") {
          boundaryFiredRef.current = true;
          clearFallbackTimer();
          const charIdx = event.charIndex;
          const found = wordRanges.find(
            (r) => charIdx >= r.start && charIdx <= r.end
          );
          if (found) {
            setActiveWordIndex(found.index);
          } else {
            const nearest = wordRanges.findIndex((r) => r.start >= charIdx);
            if (nearest !== -1) setActiveWordIndex(nearest);
          }
        }
      };

      utterance.onstart = () => {
        if (!isPlayingRef.current) return;
        // Fallback suave caso a voz do navegador não dispare eventos onboundary
        let currentIdx = 0;
        const msPerWord = Math.max(180, Math.round(340 / rateRef.current));
        fallbackTimerRef.current = setInterval(() => {
          if (boundaryFiredRef.current || !isPlayingRef.current) {
            clearFallbackTimer();
            return;
          }
          currentIdx += 1;
          if (currentIdx < wordRanges.length) {
            setActiveWordIndex(currentIdx);
          } else {
            clearFallbackTimer();
          }
        }, msPerWord);
      };

      utterance.onend = () => {
        clearFallbackTimer();
        if (isPlayingRef.current) {
          speakSentence(sentenceIdx + 1);
        }
      };

      utterance.onerror = () => {
        clearFallbackTimer();
        isPlayingRef.current = false;
        setStatus("idle");
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, clearFallbackTimer]
  );

  const play = useCallback(
    (startSentenceIdx) => {
      if (!isSupported || sentencesRef.current.length === 0) return;

      if (status === "paused" && typeof startSentenceIdx !== "number") {
        isPlayingRef.current = true;
        window.speechSynthesis.resume();
        setStatus("playing");
        return;
      }

      const idx =
        typeof startSentenceIdx === "number"
          ? startSentenceIdx
          : Math.min(activeSentenceIndex, sentencesRef.current.length - 1);

      isPlayingRef.current = true;
      setStatus("playing");
      speakSentence(Math.max(0, idx));
    },
    [isSupported, status, activeSentenceIndex, speakSentence]
  );

  const pause = useCallback(() => {
    if (!isSupported || status !== "playing") return;
    clearFallbackTimer();
    window.speechSynthesis.pause();
    setStatus("paused");
  }, [isSupported, status, clearFallbackTimer]);

  const togglePlayPause = useCallback(() => {
    if (status === "playing") {
      pause();
    } else {
      play();
    }
  }, [status, pause, play]);

  const selectPosition = useCallback(
    (sentenceIdx, wordIdx = 0) => {
      setActiveSentenceIndex(sentenceIdx);
      setActiveWordIndex(wordIdx);
      if (status === "playing") {
        speakSentence(sentenceIdx);
      }
    },
    [status, speakSentence]
  );

  // Limpa síntese ao desmontar ou mudar de página
  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      clearFallbackTimer();
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported, clearFallbackTimer]);

  return {
    isSupported,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    rate,
    setRate,
    status,
    activeSentenceIndex,
    activeWordIndex,
    play,
    pause,
    stop,
    togglePlayPause,
    selectPosition,
  };
}
