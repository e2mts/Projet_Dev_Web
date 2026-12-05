import { useEffect, useState } from "react";

export default function SearchBar({ value, onChange, placeholder = "Rechercher..." }) {
  const [text, setText] = useState(value || "");

  useEffect(() => {
    const t = setTimeout(() => onChange(text), 350);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line

  return (
    <input
      className="search"
      value={text}
      placeholder={placeholder}
      onChange={(e) => setText(e.target.value)}
    />
  );
}
