import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthPage from './components/AuthPage.jsx'
import Dashboard from './components/Dashboard.jsx'
import { supabase } from './lib/supabase.js'

const emptyTicket = { title: '', description: '', priority: 'medium' }
const emptyEditTicket = { ...emptyTicket, status: 'open' }

export default function App() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [roleReady, setRoleReady] = useState(false)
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
    if (!supabase) {
      setAuthReady(true)
      setRoleReady(true)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthReady(true)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('devticket-theme', theme)
  }, [theme])

  useEffect(() => {
    let active = true

    async function loadRole() {
      if (!session || !supabase) {
        setIsAdmin(false)
        setRoleReady(true)
        return
      }

      setRoleReady(false)
      const { data, error: roleError } = await supabase
        .from('users')
        .select('role')
        .eq('id', session.user.id)
        .maybeSingle()

      if (!active) return

      if (roleError) {
        setIsAdmin(false)
        setError(`Could not load your account role: ${roleError.message}`)
      } else {
        setIsAdmin(data?.role === 'admin')
      }

      setRoleReady(true)
    }

    loadRole()
    return () => {
      active = false
    }
  }, [session])

  const loadTickets = useCallback(async () => {
    if (!session || !supabase) return

    setLoading(true)
    setError('')

    try {
      let query = supabase
        .from('tickets')
        .select('*')
        .order('created_at', { ascending: false })

      if (status !== 'all') query = query.eq('status', status)
      if (priority !== 'all') query = query.eq('priority', priority)

      const searchTerm = search.trim()
      if (searchTerm) {
        query = query.or(
          `title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`,
        )
      }

      const { data, error: queryError } = await query
      if (queryError) throw queryError
      setTickets(data)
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

    if (!supabase) {
      setAuthError('Add your Supabase URL and publishable key to .env to get started.')
      return
    }

    try {
      const { data, error: authError } =
        mode === 'login'
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({
              email,
              password,
              options: { data: { full_name: name.trim() } },
            })

      if (authError) {
        setAuthError(authError.message)
        return
      }

      if (mode === 'signup') {
        if (!data.session) {
          setAuthError(
            'Email confirmation is enabled in Supabase. Turn off Confirm email to sign in right after signup.',
          )
        }
        return
      }

      const { data: account, error: roleError } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle()

      if (roleError) {
        await supabase.auth.signOut()
        setAuthError(`Could not verify account role: ${roleError.message}`)
      } else if (loginPortal === 'admin' && account?.role !== 'admin') {
        await supabase.auth.signOut()
        setAuthError('This account does not have admin access.')
      } else if (loginPortal === 'user' && account?.role === 'admin') {
        await supabase.auth.signOut()
        setAuthError('This is an admin account. Choose Admin login.')
      }
    } catch (requestError) {
      setAuthError(requestError.message)
    }
  }

  async function createTicket(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const { error: insertError } = await supabase.from('tickets').insert({
        ...createForm,
        title: createForm.title.trim(),
        user_id: session.user.id,
      })

      if (insertError) throw insertError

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
      const { error: updateError } = await supabase
        .from('tickets')
        .update({ status: nextStatus })
        .eq('id', id)

      if (updateError) throw updateError
      await loadTickets()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteTicket(id) {
    try {
      const { error: deleteError } = await supabase
        .from('tickets')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError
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
      const { error: updateError } = await supabase
        .from('tickets')
        .update({
          ...editForm,
          title: editForm.title.trim(),
          description: editForm.description.trim(),
        })
        .eq('id', editingTicket.id)

      if (updateError) throw updateError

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
      onSignOut={() => supabase.auth.signOut()}
      saving={saving}
    />
  )
}
