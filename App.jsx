import { useEffect, useMemo, useState } from 'react';

const API_BASE = 'http://localhost:4000/api';
const users = [
  { id: 'user1', name: 'Alice' },
  { id: 'user2', name: 'Bob' }
];

function fetchJson(url, options) {
  return fetch(url, options).then(async (res) => {
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Request failed');
    }
    return res.json();
  });
}

function App() {
  const [selectedUser, setSelectedUser] = useState(users[0].id);
  const [docs, setDocs] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [shareUser, setShareUser] = useState(users[1].id);

  const ownedDocs = useMemo(() => docs.filter((doc) => doc.owner === selectedUser), [docs, selectedUser]);
  const sharedDocs = useMemo(() => docs.filter((doc) => doc.owner !== selectedUser), [docs, selectedUser]);

  useEffect(() => {
    loadDocuments();
  }, [selectedUser]);

  useEffect(() => {
    if (activeDoc) {
      setTitle(activeDoc.title);
    }
  }, [activeDoc]);

  function loadDocuments() {
    fetchJson(`${API_BASE}/docs?user=${selectedUser}`)
      .then(setDocs)
      .catch((err) => setError(err.message));
  }

  function createDocument() {
    fetchJson(`${API_BASE}/docs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Untitled document', owner: selectedUser, content: '<p>Start editing...</p>' }),
    })
      .then((doc) => {
        setDocs((current) => [...current, doc]);
        setActiveDoc(doc);
      })
      .catch((err) => setError(err.message));
  }

  function selectDoc(doc) {
    fetchJson(`${API_BASE}/docs/${doc.id}`)
      .then((fullDoc) => setActiveDoc(fullDoc))
      .catch((err) => setError(err.message));
  }

  function saveDocument() {
    if (!activeDoc) return;
    fetchJson(`${API_BASE}/docs/${activeDoc.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content: activeDoc.content }),
    })
      .then((updated) => {
        setActiveDoc(updated);
        setDocs((current) => current.map((doc) => (doc.id === updated.id ? updated : doc)));
      })
      .catch((err) => setError(err.message));
  }

  function renameDocument() {
    if (!activeDoc) return;
    fetchJson(`${API_BASE}/docs/${activeDoc.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })
      .then((updated) => {
        setActiveDoc(updated);
        setDocs((current) => current.map((doc) => (doc.id === updated.id ? updated : doc)));
      })
      .catch((err) => setError(err.message));
  }

  function updateContent(html) {
    setActiveDoc((current) => (current ? { ...current, content: html } : current));
  }

  function applyFormat(command, value = null) {
    document.execCommand(command, false, value);
    const editor = document.getElementById('editor');
    if (editor) {
      updateContent(editor.innerHTML);
    }
  }

  function uploadAttachment(event) {
    const file = event.target.files[0];
    setUploadFile(file);
  }

  function submitUpload() {
    if (!activeDoc || !uploadFile) return;
    const formData = new FormData();
    formData.append('file', uploadFile);
    fetch(`${API_BASE}/docs/${activeDoc.id}/upload`, {
      method: 'POST',
      body: formData,
    })
      .then((res) => res.json())
      .then(() => {
        setUploadFile(null);
        loadDocuments();
      })
      .catch((err) => setError(err.message));
  }

  function shareDocument() {
    if (!activeDoc) return;
    fetchJson(`${API_BASE}/docs/${activeDoc.id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: shareUser }),
    })
      .then((updated) => {
        setActiveDoc(updated);
        setDocs((current) => current.map((doc) => (doc.id === updated.id ? updated : doc)));
      })
      .catch((err) => setError(err.message));
  }

  return (
    <div className="app-shell">
      <header className="toolbar">
        <div>
          <strong>Ajaia Docs</strong>
        </div>
        <div className="user-switch">
          <label>
            Active user:
            <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <button onClick={createDocument}>New document</button>
        </div>
      </header>

      <main className="content-grid">
        <aside className="sidebar">
          <section>
            <h2>Owned documents</h2>
            <ul>
              {ownedDocs.map((doc) => (
                <li key={doc.id} onClick={() => selectDoc(doc)} className={activeDoc?.id === doc.id ? 'active' : ''}>
                  {doc.title}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Shared documents</h2>
            <ul>
              {sharedDocs.map((doc) => (
                <li key={doc.id} onClick={() => selectDoc(doc)} className={activeDoc?.id === doc.id ? 'active' : ''}>
                  {doc.title}
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <section className="editor-panel">
          {error && <div className="error-banner">{error}</div>}
          {!activeDoc ? (
            <div className="empty-state">Select a document or create one to start writing.</div>
          ) : (
            <>
              <div className="doc-header">
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document title" />
                <button onClick={renameDocument} disabled={!title.trim()}>
                  Rename
                </button>
                <button onClick={saveDocument}>Save</button>
              </div>
              <div className="formatting-bar">
                <button type="button" onClick={() => applyFormat('bold')}><strong>B</strong></button>
                <button type="button" onClick={() => applyFormat('italic')}><em>I</em></button>
                <button type="button" onClick={() => applyFormat('underline')}><u>U</u></button>
                <button type="button" onClick={() => applyFormat('formatBlock', '<h2>')}>
                  H2
                </button>
                <button type="button" onClick={() => applyFormat('insertUnorderedList')}>• List</button>
                <button type="button" onClick={() => applyFormat('insertOrderedList')}>1. List</button>
              </div>
              <div id="editor" className="editor" contentEditable suppressContentEditableWarning onInput={(e) => updateContent(e.currentTarget.innerHTML)} dangerouslySetInnerHTML={{ __html: activeDoc.content }} />

              <div className="meta-panel">
                <div className="attachments">
                  <label>
                    Upload attachment:
                    <input type="file" onChange={uploadAttachment} />
                  </label>
                  <button type="button" onClick={submitUpload} disabled={!uploadFile}>Upload</button>
                </div>
                <div className="share-panel">
                  <label>
                    Share with:
                    <select value={shareUser} onChange={(e) => setShareUser(e.target.value)}>
                      {users.filter((user) => user.id !== selectedUser).map((user) => (
                        <option key={user.id} value={user.id}>{user.name}</option>
                      ))}
                    </select>
                  </label>
                  <button type="button" onClick={shareDocument}>Share</button>
                </div>
              </div>
              <div className="attachments-list">
                <h3>Attachments</h3>
                <ul>
                  {(activeDoc.attachments || []).map((attachment) => (
                    <li key={attachment.id}><a href={attachment.url} target="_blank" rel="noreferrer">{attachment.originalName}</a></li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
