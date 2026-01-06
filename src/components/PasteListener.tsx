import { useEffect, useRef } from "react";

type PasteBoundaryProps = {
  onPaste: (text: string) => void;
  children: React.ReactNode;
};

const PasteBoundary = ({ onPaste, children }: PasteBoundaryProps) => {
  const isActiveRef = useRef(false);

  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      if (!isActiveRef.current) return;

      const text = e.clipboardData?.getData("text");
      if (text) {
        onPaste(text);
      }
    };

    document.addEventListener("paste", handler);
    return () => document.removeEventListener("paste", handler);
  }, [onPaste]);

  return (
    <div
      tabIndex={0}
      onFocus={() => (isActiveRef.current = true)}
      onBlur={() => (isActiveRef.current = false)}
      style={{ outline: "none" }}
    >
      {children}
    </div>
  );
};

export default PasteBoundary;
