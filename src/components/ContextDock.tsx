import IconButton from '../ui/IconButton';
import { Pin, ExternalLink, Copy, FolderOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useState } from 'preact/hooks';

export default function ContextDock(){
  const [open, setOpen] = useState(true);
  if(!open){
    return (
      <aside class="panel" style="width:36px; display:flex; flex-direction:column; align-items:center; gap:6px; margin:0 8px 8px 0; padding:6px;">
        <IconButton label="Expand Preview" onClick={()=>setOpen(true)}><PanelRightOpen size={18}/></IconButton>
      </aside>
    );
  }
  return (
    <aside class="panel" style="width:280px; display:flex; flex-direction:column; margin:0 8px 8px 0;">
      <div style="display:flex; align-items:center; gap:6px; padding:8px; border-bottom:1px solid var(--seam);">
        <div style="flex:1; font-weight:600; overflow:hidden; text-overflow:ellipsis;">README.md · 4 KB</div>
        <IconButton label="Pin to Phase"><Pin size={18}/></IconButton>
        <IconButton label="Reveal in OS"><FolderOpen size={18}/></IconButton>
        <IconButton label="Copy Path"><Copy size={18}/></IconButton>
        <IconButton label="Pop out"><ExternalLink size={18}/></IconButton>
        <IconButton label="Collapse" onClick={()=>setOpen(false)}><PanelRightClose size={18}/></IconButton>
      </div>
      <div style="padding:10px; white-space:pre-wrap; color:var(--muted)">This is a preview. (Rendered/raw toggle later.)</div>
    </aside>
  );
}
