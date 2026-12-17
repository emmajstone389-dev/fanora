'use client';
import {useState} from 'react';
export default function Moderator(){
 const [key,setKey]=useState(''),[items,setItems]=useState([]),[status,setStatus]=useState('');
 async function load(e){e.preventDefault();setStatus('Loading…');try{
 const r=await fetch('/api/moderator',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({action:'list'})});
 const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');setItems(d.dataItems||[]);setStatus('Queue loaded');
 }catch(e){setStatus(e.message)}}
 return <main style={{maxWidth:800,margin:'40px auto',padding:24}}><h1>Fanora moderation</h1><form onSubmit={load}><label>Moderator key <input type="password" value={key} onChange={e=>setKey(e.target.value)} required autoComplete="off"/></label><button>Load queue</button></form><p role="status">{status}</p>{items.map(item=><article key={item.id} style={{padding:16,borderBottom:'1px solid #555'}}><h2>{item.data?.title}</h2><p>{item.data?.fandom} · {item.data?.characters}</p><p>Artist: {item.data?.artist||'Unknown'}</p><p>{item.data?.source}</p></article>)}</main>
}
