const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Renders text with the search query softly highlighted. */
export default function Highlight({ text, query }) {
  const needle = query.trim();
  if (!needle) return text;
  const pieces = text.split(new RegExp(`(${escapeRegExp(needle)})`, 'gi'));
  // With a capturing group, every odd piece is a match.
  return pieces.map((piece, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="search-mark">
        {piece}
      </mark>
    ) : (
      piece
    ),
  );
}
