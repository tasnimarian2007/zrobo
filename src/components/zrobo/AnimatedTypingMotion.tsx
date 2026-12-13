import { useEffect, useState } from "react";

const WORDS = [
  "Your Robotics Learning Companion",
  "Your Spatial Circuit & 3D Lab",
  "Your AI Robotics Engineering Mentor",
];

interface AnimatedTypingMotionProps {
  isLight?: boolean;
}

export function AnimatedTypingMotion({ isLight = false }: AnimatedTypingMotionProps) {
  const [i, setI] = useState(0);
  const [j, setJ] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    const currentWord = WORDS[i];
    const delay = isDeleting ? 55 : j === currentWord.length ? 1600 : 95;

    const timeout = setTimeout(() => {
      if (isDeleting) {
        const nextJ = j - 1;
        setText(currentWord.substring(0, nextJ));
        setJ(nextJ);

        if (nextJ <= 0) {
          setIsDeleting(false);
          setI((prev) => (prev + 1) % WORDS.length);
        }
      } else {
        if (j === currentWord.length) {
          setIsDeleting(true);
        } else {
          const nextJ = j + 1;
          setText(currentWord.substring(0, nextJ));
          setJ(nextJ);
        }
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [j, i, isDeleting]);

  // Highlight the word "Robotics" in the signature blue/gradient
  const highlightWord = "Robotics";
  const idx = text.indexOf(highlightWord);

  return (
    <span className="block mt-1 min-h-[2.2em]">
      {idx !== -1 ? (
        <>
          {text.slice(0, idx)}
          <span className={isLight ? "text-[#2563EB]" : "text-hero-gradient"}>
            {text.slice(idx, idx + highlightWord.length)}
          </span>
          {text.slice(idx + highlightWord.length)}
        </>
      ) : (
        text
      )}
      <span
        className={`inline-block w-[3px] h-[0.9em] ml-1 align-middle animate-pulse ${
          isLight ? "bg-[#2563EB]" : "bg-cyan-400"
        }`}
        aria-hidden="true"
      />
    </span>
  );
}
