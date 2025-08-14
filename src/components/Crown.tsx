type Props = { previewOpen?: boolean; onTogglePreview?: () => void };

export default function Crown({ previewOpen, onTogglePreview }: Props){
  return (
    <div style="display:grid; grid-template-columns:auto 1fr auto; gap:12px; align-items:center;">
      <div style="font-weight:700; letter-spacing:.12em;">ANCHORIUM</div>
      <input class="urlbar" placeholder="Search everywhere…" />
      <button class="btn" onClick={onTogglePreview}>
        {previewOpen ? "▸ Collapse" : "◂ Expand"}
      </button>
    </div>
  );
}
