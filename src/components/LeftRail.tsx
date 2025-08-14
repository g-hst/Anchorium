import IconButton from '../ui/IconButton';
import { Globe2, Folder, Filter, Link2 } from 'lucide-react';
import { useState } from 'preact/hooks';

export default function LeftRail(){
  const [mode, setMode] = useState<'files'|'web'>('files');
  const [filterOpen, setFilterOpen] = useState(false);
  const [relay, setRelay] = useState(false); // “send to browser” badge

  return (
    <aside class="panel" style="width:260px; display:flex; flex-direction:column; margin:0 8px 8px 8px; padding:8px; gap:8px;">
      {/* Files/Web segmented */}
      <div style="display:flex; gap:6px;">
        <IconButton label="Files" active={mode==='files'} onClick={()=>setMode('files')}><Folder size={18}/></IconButton>
        <IconButton label="Web"   active={mode==='web'}   onClick={()=>setMode('web')}><Globe2 size={18}/></IconButton>
        <div style="flex:1" />
        <span style="position:relative;">
          <IconButton label={relay ? "Filter (Relaying to Browser)" : "Filter"} onClick={()=>setFilterOpen(v=>!v)}>
            <div style="position:relative">
              <Filter size={18}/>
              {relay && <Link2 size={10} style="position:absolute; right:-2px; bottom:-2px;" />}
            </div>
          </IconButton>
        </span>
      </div>

      {/* Inline filter (collapsed by default) */}
      {filterOpen && (
        <input class="panel" placeholder={mode==='web' ? "Filter or search web…" : "Filter files…"}
               style="height:30px; padding:0 8px; border:1px solid var(--seam); background:var(--panel);" />
      )}

      {/* Sections */}
      <Section title="Anchors" items={["Projects","Downloads","Anchorite","Rituals","Screens","Temp"]} />
      <Section title="Recents" items={["notes.txt","screenshot.png"]} />
      <Section title="Staging" items={[]} staging />
    </aside>
  );
}

function Section({ title, items, staging=false }:{title:string; items:string[]; staging?:boolean;}){
  return (
    <div>
      <div style="opacity:.7; margin:8px 0 6px 0; font-weight:600">{title}</div>
      {staging
        ? <div class="panel" style="height:56px; display:flex; align-items:center; justify-content:center; opacity:.8;">Drag items here</div>
        : items.map(n=>(
            <div class="panel" style="padding:8px; margin-bottom:6px; cursor:default;">{n}</div>
          ))
      }
    </div>
  );
}
