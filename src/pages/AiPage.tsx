import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axiosConfig';
import { getAssociations } from '../api/associationService';
import { getMyProfile } from '../api/userService';
import { getUserAssociationRoles } from '../api/userAssociationRoleService';
import { useRole } from '../hooks/useRole';
import type { PageResponse } from '../types/association';
import './pottal.css';

type Conversation = {id:number; title:string; status:string};
type Message = {id:number; role:string; content:string};
type Confirmation = {id:number; actionName:string; description:string; payload:string; expiresAt:string; status:string};
type ChatResponse = {conversation:Conversation; message:Message; pendingConfirmations:Confirmation[]};
type Choice = {id:number; name:string};
const base = (id:number) => `/v1/associations/${id}/ai`;
async function pages<T>(url:string, params:Record<string,string> = {}) {
  const result:T[] = [];
  for(let page=0;;page++) {
    const {data} = await api.get<PageResponse<T>>(url,{params:{...params,page,size:50}});
    result.push(...data.content);
    if(data.last || page+1>=data.totalPages) return result;
  }
}
// Read SSE events from the authenticated Axios fetch response.
async function streamChat(
  associationId: number,
  request: { message: string; conversationId?: number },
  onChunk: (content: string) => void,
): Promise<ChatResponse> {
  const { data: stream } = await api.post<ReadableStream<Uint8Array>>(
    `${base(associationId)}/chat/stream`, request,
    { adapter: 'fetch', responseType: 'stream', timeout: 180000,
      headers: { Accept: 'text/event-stream, application/json' } },
  );
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      let boundary: RegExpExecArray | null;
      while ((boundary = /\r?\n\r?\n/.exec(buffer)) !== null) {
        const frame = buffer.slice(0, boundary.index);
        buffer = buffer.slice(boundary.index + boundary[0].length);
        const lines = frame.split(/\r?\n/);
        const event = lines.find(line => line.startsWith('event:'))?.slice(6).trim();
        const payload = lines.filter(line => line.startsWith('data:'))
          .map(line => line.slice(5).replace(/^ /, '')).join('\n');
        if (!payload) continue;
        if (event === 'chunk') {
          const data = JSON.parse(payload) as { content?: string };
          if (typeof data.content === 'string') onChunk(data.content);
        } else if (event === 'complete') {
          const data = JSON.parse(payload) as ChatResponse;
          if (!data.conversation || !data.message) throw new Error('Réponse finale invalide.');
          return data;
        } else if (event === 'error') {
          throw new Error('La génération a été interrompue. Vérifiez votre historique avant de réessayer.');
        }
      }
      if (done) throw new Error('Flux interrompu. Vérifiez votre historique avant de réessayer.');
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

function Inline({value}:{value:string}) {
  return <>{value.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part,i)=>part.startsWith('**')?<strong key={i}>{part.slice(2,-2)}</strong>:part.startsWith('`')?<code key={i}>{part.slice(1,-1)}</code>:part)}</>;
}
function Markdown({value}:{value:string}) {
  const lines=value.replace(/<br\s*\/?>/gi,' ↵ ').split('\n');
  const blocks:React.ReactNode[]=[];
  for(let i=0;i<lines.length;i++) {
    const line=lines[i];
    if(line.startsWith('```')) {const code=[];while(++i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i]);blocks.push(<pre key={i}>{code.join('\n')}</pre>);}
    else if(line.trim().startsWith('|') && lines[i+1]?.includes('---')) {const cells=(v:string)=>v.trim().replace(/^\||\|$/g,'').split('|');const head=cells(line);const rows:string[][]=[];i++;while(lines[i+1]?.trim().startsWith('|'))rows.push(cells(lines[++i]));blocks.push(<div className="ai-table" key={i}><table><thead><tr>{head.map((v,j)=><th key={j}><Inline value={v}/></th>)}</tr></thead><tbody>{rows.map((r,j)=><tr key={j}>{r.map((v,k)=><td key={k}><Inline value={v}/></td>)}</tr>)}</tbody></table></div>);}
    else if (/^\s*(?:[-*+] |\d+[.)] )/.test(line)) {
      const ordered = /^\s*\d+[.)] /.test(line);
      const pattern = ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/;
      const items: string[] = [line.replace(pattern, '')];
      while (i + 1 < lines.length && pattern.test(lines[i + 1])) {
        items.push(lines[++i].replace(pattern, ''));
      }
      const List = ordered ? 'ol' : 'ul';
      blocks.push(<List key={i}>{items.map((item, j) => <li key={j}><Inline value={item} /></li>)}</List>);
    }
    else if(/^#{1,6} /.test(line))blocks.push(<h3 key={i}><Inline value={line.replace(/^#+ /,'')}/></h3>);
    else if(line.trim())blocks.push(<p key={i}><Inline value={line}/></p>);
  }
  return <>{blocks}</>;
}
export default function AiPage(){
  const {isSuperAdmin}=useRole();
  const location=useLocation();
  const initialPrompt=typeof location.state?.prompt==='string'?location.state.prompt.slice(0,10000):'';
  const requestedAssociationId = location.state?.associationId;
  const initialAssociationId = typeof requestedAssociationId === 'number'
    && Number.isSafeInteger(requestedAssociationId) && requestedAssociationId > 0
    ? requestedAssociationId : null;
  const [choices,setChoices]=useState<Choice[]>([]);
  const [association,setAssociation]=useState<number|null>(null);
  const [conversations,setConversations]=useState<Conversation[]>([]);
  const [current,setCurrent]=useState<Conversation|null>(null);
  const [messages,setMessages]=useState<Message[]>([]);
  const [confirmations,setConfirmations]=useState<Confirmation[]>([]);
  const [draft,setDraft]=useState(initialPrompt);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [ready,setReady]=useState(false);
  const [title,setTitle]=useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [streamedContent, setStreamedContent] = useState('');
  const followStreamRef = useRef(true);
  const [showLatestButton, setShowLatestButton] = useState(false);
  const conversationRef = useRef<HTMLDivElement>(null);
  const latestMessageRef = useRef<HTMLElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const sendingRef = useRef(false);
  const restoreFocusRef = useRef(false);

  const isEmpty = messages.length === 0 && !pendingQuestion && confirmations.length === 0;
  const canWrite = ready && association !== null && !busy && current?.status !== 'ARCHIVED';
  const canSend = canWrite && draft.trim().length > 0;
  const associationName = choices.find(item => item.id === association)?.name;

  // Keep the composer outside the scrolling conversation.
  useLayoutEffect(() => {
    const panel = conversationRef.current;
    if (!panel) return;

    if (pendingQuestion) {
      if (followStreamRef.current) panel.scrollTop = panel.scrollHeight;
    } else if (latestMessageRef.current) {
      const target = latestMessageRef.current;
      panel.scrollTop += target.getBoundingClientRect().top
        - panel.getBoundingClientRect().top - 16;
    } else {
      panel.scrollTop = 0;
    }

    setShowLatestButton(
      panel.scrollHeight - panel.clientHeight - panel.scrollTop > 96
    );
  }, [messages, pendingQuestion, streamedContent, confirmations.length]);

  // Expand the input as the user types, up to its CSS height limit.
  useLayoutEffect(() => {
    const input = composerRef.current;
    if (!input) return;
    input.style.height = '0px';
    const maxHeight = parseFloat(window.getComputedStyle(input).maxHeight);
    input.style.height = `${Math.min(input.scrollHeight, Number.isFinite(maxHeight) ? maxHeight : 168)}px`;
  }, [draft]);

  // Return keyboard focus after a chat request, without scrolling the page.
  useEffect(() => {
    if (!busy && restoreFocusRef.current) {
      restoreFocusRef.current = false;
      if (canWrite) composerRef.current?.focus({ preventScroll: true });
    }
  }, [busy, canWrite]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const list: Choice[] = [];
        if (isSuperAdmin) {
          for (let page = 0;; page++) {
            const response = await getAssociations({}, page, 50, 'id,asc');
            list.push(...response.content);
            if (response.last || !response.content.length || page + 1 >= response.totalPages) break;
          }
        } else {
          const me = await getMyProfile();
          if (!me.id) throw Error('Profil indisponible');
          for (let page = 0;; page++) {
            const response = await getUserAssociationRoles({ userId: me.id }, page, 50);
            list.push(...response.content.map(item => ({
              id: item.associationId,
              name: item.associationName || `Association ${item.associationId}`,
            })));
            if (response.last || !response.content.length || page + 1 >= response.totalPages) break;
          }
        }
        if (!active) return;
        const accessible = [...new Map(list.map(item => [item.id, item])).values()];
        setChoices(accessible);

        // A finance shortcut may preselect an authorized association, but never sends a message.
        if (initialAssociationId !== null) {
          if (!accessible.some(item => item.id === initialAssociationId)) {
            setError('L’association demandée n’est pas accessible dans Pottal AI.');
            return;
          }
          setAssociation(initialAssociationId);
          const [history, pending] = await Promise.all([
            pages<Conversation>(`${base(initialAssociationId)}/conversations`, { sort: 'updatedAt,desc' }),
            pages<Confirmation>(`${base(initialAssociationId)}/confirmations`, { status: 'PENDING' }),
          ]);
          if (active) {
            setConversations(history);
            setConfirmations(pending);
          }
        }
      } catch {
        if (active) setError('Impossible de charger vos associations ou leurs conversations. Vérifiez vos droits AI_CHAT.');
      } finally {
        if (active) setReady(true);
      }
    }
    void load();
    return () => { active = false; };
  }, [isSuperAdmin, initialAssociationId]);
  async function refresh(id:number){const [c,p]=await Promise.all([pages<Conversation>(`${base(id)}/conversations`,{sort:'updatedAt,desc'}),pages<Confirmation>(`${base(id)}/confirmations`,{status:'PENDING'})]);setConversations(c);setConfirmations(p);}
  async function run(work:()=>Promise<void>){setBusy(true);setError('');try{await work();}catch(e){const err=e as {response?:{status?:number;data?:{message?:string}}};setError(err.response?.status===403?'Accès refusé : vérifiez la permission AI_CHAT et vos droits dans cette association.':err.response?.data?.message||(e instanceof Error && !err.response ? e.message : '')||'La requête a échoué. Vérifiez le backend et actualisez avant de réessayer une action.');}finally{setBusy(false);}}
  async function select(id:number){setAssociation(id||null);setCurrent(null);setMessages([]);setConversations([]);setConfirmations([]);if(id)await run(()=>refresh(id));}
  async function open(c:Conversation){if(!association)return;await run(async()=>{const m=await pages<Message>(`${base(association)}/conversations/${c.id}/messages`,{sort:'id,asc'});setCurrent(c);setTitle(c.title);setMessages(m.filter(x=>x.role==='USER'||x.role==='ASSISTANT'));});}
  async function send() {
    if (!canSend || !association || sendingRef.current) return;

    const text = draft.trim();
    sendingRef.current = true;
    restoreFocusRef.current = true;
    setDraft('');
    followStreamRef.current = true;
    setStreamedContent('');
    setPendingQuestion(text);
    let responseReceived = false;

    try {
      await run(async () => {
        const data = await streamChat(
          association,
          { message: text, ...(current ? { conversationId: current.id } : {}) },
          chunk => setStreamedContent(previous => previous + chunk),
        );

        responseReceived = true;
        setCurrent(data.conversation);
        setTitle(data.conversation.title);
        setMessages(old => [...old, { id: -Date.now(), role: 'USER', content: text }, data.message]);
        setPendingQuestion(null);
        setStreamedContent('');
        setConfirmations(old => [...new Map([...old, ...(data.pendingConfirmations ?? [])].map(item => [item.id, item])).values()]);
        await refresh(association);
      });
    } finally {
      // Keep the draft available after failure; the server may already have saved it.
      if (!responseReceived) setDraft(text);
      setPendingQuestion(null);
      setStreamedContent('');
      sendingRef.current = false;
    }
  }

  async function edit(action:'title'|'archive'|'restore'){if(!association||!current)return;await run(async()=>{const {data}=await api.patch<Conversation>(`${base(association)}/conversations/${current.id}/${action}`,null,{params:action==='title'?{title:title.trim()}:undefined});setCurrent(data);setTitle(data.title);await refresh(association);});}
  async function decide(c:Confirmation,action:'approve'|'reject'|'cancel'){if(!association)return;if(action==='approve'&&!window.confirm('Confirmer explicitement cette action ? Elle peut déclencher un envoi réel si le backend est configuré pour cela.'))return;await run(async()=>{if(action==='cancel')await api.patch(`${base(association)}/confirmations/${c.id}/cancel`);else{const {data}=await api.post<ChatResponse>(`${base(association)}/confirmations/${c.id}/decision`,{approved:action==='approve'},{timeout:180000});if(current?.id===data.conversation.id)setMessages(old=>[...old,data.message]);}await refresh(association);});}
  return (
    <div className="pottal-ai">
      <aside className="ai-sidebar">
        <button
          type="button"
          className="ai-sidebar-toggle"
          aria-expanded={sidebarOpen}
          aria-controls="ai-sidebar-content"
          onClick={() => setSidebarOpen(open => !open)}
        >
          <span>
            {association
              ? choices.find(item => item.id === association)?.name || 'Association'
              : 'Choisir une association'}
            {' · Historique'}
          </span>
          <span aria-hidden="true">{sidebarOpen ? '▴' : '▾'}</span>
        </button>
        <div
          id="ai-sidebar-content"
          className={`ai-sidebar-content${sidebarOpen ? ' is-open' : ''}`}
        >
          <Link to="/">← Tableau de bord</Link>
          <h2>POTTAL_AI</h2>
          <p>L’intelligence au service du collectif.</p>
          <label htmlFor="ai-association">Association</label>
          <select
            id="ai-association"
            disabled={busy || !ready}
            value={association ?? ''}
            onChange={e => void select(Number(e.target.value))}
          >
            <option value="">Sélectionner une association</option>
            {choices.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <button
            disabled={busy || !ready || !association}
            onClick={() => {
              setCurrent(null);
              setMessages([]);
              setDraft('');
              setTitle('');
              setSidebarOpen(false);
            }}
          >
            ＋ Nouvelle conversation
          </button>
          <h3>Historique</h3>
          {conversations.map(c => (
            <button
              key={c.id}
              disabled={busy}
              className={current?.id === c.id ? 'selected' : ''}
              onClick={() => {
                setSidebarOpen(false);
                void open(c);
              }}
            >
              {c.title} {c.status === 'ARCHIVED' ? ' · Archivée' : ''}
            </button>
          ))}
        </div>
      </aside>

      <main className="ai-main">
        <header className="ai-header">
          <div className="ai-header-brand">
            <span className="ai-brand-mark" aria-hidden="true">✦</span>
            <div className="ai-header-copy">
              <strong>Pottal AI</strong>
              <small>{associationName || 'Assistant associatif'}</small>
            </div>
          </div>

          {current && (
            <div className="ai-thread-controls">
              <span className="ai-thread-title" title={current.title}>
                {current.title}
              </span>
              <details className="ai-thread-options" key={current.id}>
                <summary aria-label="Options de la conversation">Options ▾</summary>
                <div className="ai-thread-panel">
                  <label htmlFor="ai-thread-title">Titre de la conversation</label>
                  <input
                    id="ai-thread-title"
                    value={title}
                    maxLength={255}
                    disabled={busy}
                    onChange={e => setTitle(e.target.value)}
                  />
                  <button
                    type="button"
                    disabled={busy || !title.trim()}
                    onClick={() => void edit('title')}
                  >
                    Renommer
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void edit(current.status === 'ARCHIVED' ? 'restore' : 'archive')}
                  >
                    {current.status === 'ARCHIVED' ? 'Restaurer la conversation' : 'Archiver la conversation'}
                  </button>
                </div>
              </details>
            </div>
          )}
        </header>

        <div className={`ai-workspace${isEmpty ? ' is-empty' : ''}`}>
          <div className="ai-conversation-frame">
            <div
              className="ai-conversation"
              ref={conversationRef}
              role="region"
              aria-label="Conversation Pottal AI"
              tabIndex={0}
              onScroll={e => {
                const panel = e.currentTarget;
                setShowLatestButton(panel.scrollHeight - panel.clientHeight - panel.scrollTop > 96);
              }}
            >
              <section className="ai-messages" aria-live="polite">
                {messages.map((m, i) => (
                  <article
                    key={`${m.id}-${i}`}
                    ref={i === messages.length - 1 ? latestMessageRef : undefined}
                    className={m.role === 'USER' ? 'ai-user' : 'ai-assistant'}
                    aria-label={m.role === 'USER' ? 'Votre message' : 'Réponse de Pottal AI'}
                  >
                    {m.role !== 'USER' && (
                      <div className="ai-message-author">
                        <span className="ai-message-mark" aria-hidden="true">✦</span>
                        <strong>Pottal AI</strong>
                      </div>
                    )}
                    <Markdown value={m.content || ''} />
                  </article>
                ))}

                {pendingQuestion && (
                  <article className="ai-user" aria-label="Votre message">
                    <Markdown value={pendingQuestion} />
                  </article>
                )}

                {pendingQuestion && streamedContent && (
                  <article className="ai-assistant" aria-label="Réponse de Pottal AI en cours">
                    <div className="ai-message-author">
                      <span className="ai-message-mark" aria-hidden="true">✦</span>
                      <strong>Pottal AI</strong>
                    </div>
                    <Markdown value={streamedContent} />
                  </article>
                )}

                {busy && !streamedContent && (
                  <div className="ai-processing" role="status">
                    <span className="ai-loading-dot" aria-hidden="true" />
                    {pendingQuestion ? 'Pottal AI prépare sa réponse…' : 'Chargement en cours…'}
                  </div>
                )}
              </section>

              {confirmations.length > 0 && (
                <section className="ai-confirmations">
                  <h3>Actions en attente dans cette association</h3>
                  {confirmations.map(c => (
                    <article key={c.id}>
                      <strong>{c.actionName}</strong>
                      <p>{c.description}</p>
                      <pre>{c.payload}</pre>
                      <small>Expiration : {new Date(c.expiresAt).toLocaleString('fr-FR')}</small>
                      <div>
                        <button disabled={busy} onClick={() => void decide(c, 'approve')}>Confirmer</button>
                        <button disabled={busy} onClick={() => void decide(c, 'reject')}>Refuser</button>
                        <button disabled={busy} onClick={() => void decide(c, 'cancel')}>Annuler</button>
                      </div>
                    </article>
                  ))}
                </section>
              )}
            </div>

            {showLatestButton && !isEmpty && (
              <button
                type="button"
                className="ai-scroll-latest"
                aria-label="Défiler jusqu’en bas de la conversation"
                onClick={() => {
                  const panel = conversationRef.current;
                  followStreamRef.current = true;
                  if (panel) panel.scrollTo({
                    top: panel.scrollHeight,
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                  });
                }}
              >
                ↓ Dernier message
              </button>
            )}
          </div>

          <div className="ai-composer">
            {isEmpty && (
              <section className="ai-welcome" aria-labelledby="ai-welcome-title">
                <span className="pottal-orb" aria-hidden="true">✦</span>
                <h1 id="ai-welcome-title">Comment puis-je vous aider ?</h1>
                <p>{association ? 'Posez une question sur votre association.' : 'Sélectionnez une association pour commencer.'}</p>
                <div className="ai-welcome-suggestions">
                  {[
                    'Présente-moi mon association.',
                    'Analyse mes cotisations.',
                    'Quelles sont mes statistiques personnelles ?',
                  ].map(q => (
                    <button
                      key={q}
                      type="button"
                      className="ai-suggestion"
                      disabled={!canWrite}
                      onClick={() => {
                        setDraft(q);
                        composerRef.current?.focus({ preventScroll: true });
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {error && <div role="alert" className="ai-error">{error}</div>}

            <form
              className="ai-composer-form"
              onSubmit={e => { e.preventDefault(); void send(); }}
            >
              <textarea
                ref={composerRef}
                aria-label="Votre message"
                placeholder={current?.status === 'ARCHIVED'
                  ? 'Cette conversation est archivée.'
                  : 'Posez votre question à Pottal AI…'}
                maxLength={10000}
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={e => {
                  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  if (!e.repeat && canSend) void send();
                }}
                disabled={!canWrite}
                rows={1}
              />
              <div className="ai-composer-actions">
                <small className="ai-keyboard-hint">Entrée pour envoyer · Maj + Entrée pour un retour à la ligne</small>
                <button
                  type="submit"
                  className="pottal-primary ai-send"
                  aria-label="Envoyer le message"
                  disabled={!canSend}
                >
                  {busy ? 'En cours…' : 'Envoyer ↑'}
                </button>
              </div>
            </form>

            <small className="ai-disclaimer">
              L’IA peut se tromper. Vérifiez les informations importantes avant toute décision.
            </small>
          </div>
        </div>
      </main>
    </div>
  );
}
