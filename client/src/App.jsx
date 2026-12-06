import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthPage from './components/AuthPage.jsx'
import Dashboard from './components/Dashboard.jsx'
import { api, getToken, saveToken } from './lib/api.js'

const emptyTicket = { title: '', description: '', priority: 'medium' }
const emptyEditTicket = { ...emptyTicket, status: 'open' }

export default function App() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [roleReady, setRoleReady] = useState(false)
  const [token, setToken] = useState(() => getToken())
  const [isAdmin, setIsAdmin] = useState(false)
  const [mode, setMode] = useState('login')
  const [loginPortal, setLoginPortal] = useState('user')
  const [theme, setTheme] = useState(
    () => localStorage.getItem('devticket-theme') || 'light',
  )
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [search, setSearch] = useState('')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState(null)
  const [saving, setSaving] = useState(false)
  const [createForm, setCreateForm] = useState(emptyTicket)
  const [editForm, setEditForm] = useState(emptyEditTicket)

  useEffect(() => {
    if (!token) { setAuthReady(true); setRoleReady(true); return }
    api('/auth/me').then(account => {
      setSession({ user: account.user })
      setIsAdmin(account.role === 'admin')
    }).catch(() => { saveToken(null); setToken(null); setSession(null) })
      .finally(() => { setAuthReady(true); setRoleReady(true) })
  }, [token])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('devticket-theme', theme)
  }, [theme])

  const loadTickets = useCallback(async () => {
    if (!session) return

    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({ status, priority, search: search.trim() })
      setTickets(await api(`/tickets?${params}`))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [session, status, priority, search])

  useEffect(() => {
    loadTickets()
  }, [loadTickets])

  async function authenticate(event) {
    event.preventDefault()
    setAuthError('')

    try {
      const data = await api(mode === 'login' ? '/auth/login' : '/auth/signup', {
        method: 'POST', body: JSON.stringify({ email, password, name: name.trim() }),
      })
      if (mode === 'signup') {
        if (!data.access_token) setAuthError(data.message)
        else { saveToken(data.access_token); setToken(data.access_token); setSession({ user: data.user }) }
        return
      }
      if (loginPortal === 'admin' && data.role !== 'admin') throw new Error('This account does not have admin access.')
      if (loginPortal === 'user' && data.role === 'admin') throw new Error('This is an admin account. Choose Admin login.')
      saveToken(data.access_token); setToken(data.access_token); setSession({ user: data.user }); setIsAdmin(data.role === 'admin')
    } catch (requestError) {
      setAuthError(requestError.message)
    }
  }

  async function createTicket(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await api('/tickets', { method: 'POST', body: JSON.stringify({ ...createForm, title: createForm.title.trim() }) })

      setCreateForm(emptyTicket)
      setCreateModalOpen(false)
      await loadTickets()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function updateTicketStatus(id, nextStatus) {
    try {
      await api(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) })
      await loadTickets()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteTicket(id) {
    try {
      await api(`/tickets/${id}`, { method: 'DELETE' })
      setTickets(currentTickets =>
        currentTickets.filter(ticket => ticket.id !== id),
      )
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function startEditing(ticket) {
    setEditingTicket(ticket)
    setEditForm({
      title: ticket.title,
      description: ticket.description || '',
      priority: ticket.priority,
      status: ticket.status,
    })
  }

  async function saveTicket(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await api(`/tickets/${editingTicket.id}`, { method: 'PATCH', body: JSON.stringify({
          ...editForm,
          title: editForm.title.trim(),
          description: editForm.description.trim(),
        }) })

      setEditingTicket(null)
      await loadTickets()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const counts = useMemo(
    () => ({
      all: tickets.length,
      open: tickets.filter(ticket => ticket.status === 'open').length,
      inProgress: tickets.filter(ticket => ticket.status === 'in_progress').length,
      resolved: tickets.filter(ticket => ticket.status === 'resolved').length,
    }),
    [tickets],
  )

  if (!authReady || (session && !roleReady)) {
    return <div className="loading-screen">Loading DevTicket…</div>
  }

  if (!session) {
    return (
      <AuthPage
        mode={mode}
        setMode={setMode}
        loginPortal={loginPortal}
        setLoginPortal={setLoginPortal}
        theme={theme}
        setTheme={setTheme}
        name={name}
        setName={setName}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        error={authError}
        clearError={() => setAuthError('')}
        onSubmit={authenticate}
      />
    )
  }

  return (
    <Dashboard
      session={session}
      isAdmin={isAdmin}
      theme={theme}
      setTheme={setTheme}
      tickets={tickets}
      counts={counts}
      loading={loading}
      error={error}
      setError={setError}
      status={status}
      setStatus={setStatus}
      priority={priority}
      setPriority={setPriority}
      search={search}
      setSearch={setSearch}
      createModalOpen={createModalOpen}
      setCreateModalOpen={setCreateModalOpen}
      createForm={createForm}
      setCreateForm={setCreateForm}
      onCreateTicket={createTicket}
      editingTicket={editingTicket}
      editForm={editForm}
      setEditForm={setEditForm}
      onEditTicket={startEditing}
      onSaveTicket={saveTicket}
      onCloseEdit={() => setEditingTicket(null)}
      onStatusChange={updateTicketStatus}
      onDeleteTicket={deleteTicket}
      onSignOut={() => { saveToken(null); setToken(null); setSession(null); setTickets([]) }}
      saving={saving}
    />
  )
}
