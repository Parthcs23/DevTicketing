import {
  CheckCircle2,
  CircleDot,
  ChevronDown,
  Clock3,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  Ticket,
  X,
} from 'lucide-react'
import StatCard from './StatCard.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import TicketModal from './TicketModal.jsx'
import TicketRow from './TicketRow.jsx'

export default function Dashboard({
  session,
  isAdmin,
  theme,
  setTheme,
  tickets,
  counts,
  loading,
  error,
  setError,
  status,
  setStatus,
  priority,
  setPriority,
  search,
  setSearch,
  createModalOpen,
  setCreateModalOpen,
  createForm,
  setCreateForm,
  onCreateTicket,
  editingTicket,
  editForm,
  setEditForm,
  onEditTicket,
  onSaveTicket,
  onCloseEdit,
  onStatusChange,
  onDeleteTicket,
  onSignOut,
  saving,
}) {
  const editing = Boolean(editingTicket)
  const modalMode = editing ? 'edit' : createModalOpen ? 'create' : null
  const modalForm = editing ? editForm : createForm
  const setModalForm = editing ? setEditForm : setCreateForm
  const closeModal = editing ? onCloseEdit : () => setCreateModalOpen(false)
  const submitModal = editing ? onSaveTicket : onCreateTicket

  return (
    <div className={`app-shell ${isAdmin ? 'admin-dashboard' : 'user-dashboard'}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Ticket size={18} />
          </span>
          <span>devticket</span>
        </div>

        <div className="workspace-label">
          {isAdmin ? 'ADMIN WORKSPACE' : 'USER WORKSPACE'}
        </div>

        <nav>
          <button
            className={`nav-item ${status === 'all' ? 'active' : ''}`}
            type="button"
            onClick={() => setStatus('all')}
          >
            <LayoutGrid size={17} />
            All tickets
            <span className="nav-count">{counts.all}</span>
          </button>
          <button
            className={`nav-item ${status === 'open' ? 'active' : ''}`}
            type="button"
            onClick={() => setStatus('open')}
          >
            <CircleDot size={17} />
            Open
          </button>
          {isAdmin && (
            <>
              <button
                className={`nav-item ${status === 'in_progress' ? 'active' : ''}`}
                type="button"
                onClick={() => setStatus('in_progress')}
              >
                <Clock3 size={17} />
                In progress
              </button>
              <button
                className={`nav-item ${status === 'resolved' ? 'active' : ''}`}
                type="button"
                onClick={() => setStatus('resolved')}
              >
                <CheckCircle2 size={17} />
                Resolved
              </button>
            </>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{session.user.email?.[0]?.toUpperCase()}</div>
            <div className="profile-info">
              <strong>{session.user.email?.split('@')[0]}</strong>
              <span>{session.user.email}</span>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="Sign out"
              onClick={onSignOut}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="crumb">
              Workspace <span>/</span> Tickets
            </div>
            <h1>{isAdmin ? 'Admin dashboard' : 'My tickets'}</h1>
          </div>
          <div className="topbar-actions">
            <ThemeToggle theme={theme} setTheme={setTheme} />
            {!isAdmin && (
              <button
                className="primary"
                type="button"
                onClick={() => setCreateModalOpen(true)}
              >
                <Plus size={16} /> New ticket
              </button>
            )}
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <h2>
                {isAdmin ? 'Workspace ticket queue' : 'Your ticket overview'}
              </h2>
              <p>
                {isAdmin
                  ? 'Review and manage requests from every user.'
                  : 'Keep an eye on your support requests.'}
              </p>
            </div>
            <span className="date-note">
              {new Intl.DateTimeFormat('en', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              }).format(new Date())}
            </span>
          </section>

          <section className="stat-grid">
            <StatCard
              icon={<LayoutGrid size={17} />}
              label="Total tickets"
              value={counts.all}
              tint="blue"
            />
            <StatCard
              icon={<CircleDot size={17} />}
              label="Open"
              value={counts.open}
              tint="amber"
            />
            <StatCard
              icon={<Clock3 size={17} />}
              label="In progress"
              value={counts.inProgress}
              tint="violet"
            />
            <StatCard
              icon={<CheckCircle2 size={17} />}
              label="Resolved"
              value={counts.resolved}
              tint="green"
            />
          </section>

          <section className="ticket-section">
            <div className="list-heading">
              <div>
                <h2>{isAdmin ? 'All tickets' : 'My tickets'}</h2>
                <p>
                  {tickets.length} {tickets.length === 1 ? 'ticket' : 'tickets'}{' '}
                  found
                </p>
              </div>
            </div>

            <div className="filters">
              <div className="search-box">
                <Search size={16} />
                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search tickets…"
                />
              </div>

              <label className="select-wrap">
                <span>Status</span>
                <select
                  value={status}
                  onChange={event => setStatus(event.target.value)}
                >
                  <option value="all">All statuses</option>
                  <option value="open">Open</option>
                  {isAdmin && <option value="in_progress">In progress</option>}
                  {isAdmin && <option value="resolved">Resolved</option>}
                </select>
                <ChevronDown size={14} />
              </label>

              <label className="select-wrap">
                <span>Priority</span>
                <select
                  value={priority}
                  onChange={event => setPriority(event.target.value)}
                >
                  <option value="all">All priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <ChevronDown size={14} />
              </label>
            </div>

            {error && (
              <div className="error-banner">
                {error}
                <button
                  type="button"
                  aria-label="Dismiss error"
                  onClick={() => setError('')}
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <div className="ticket-list">
              <div className="table-head">
                <span>Ticket</span>
                <span>Status</span>
                <span>Priority</span>
                <span>Created</span>
                <span />
              </div>

              {loading ? (
                <div className="empty-state">Loading tickets…</div>
              ) : tickets.length ? (
                tickets.map((ticket, index) => (
                  <TicketRow
                    key={ticket.id}
                    ticket={ticket}
                    index={index}
                    isAdmin={isAdmin}
                    onStatus={onStatusChange}
                    onDelete={onDeleteTicket}
                    onEdit={onEditTicket}
                  />
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <Ticket size={20} />
                  </div>
                  <strong>
                    {search || status !== 'all' || priority !== 'all'
                      ? 'No tickets'
                      : 'No tickets yet'}
                  </strong>
                  <span>
                    {search || status !== 'all' || priority !== 'all'
                      ? 'Try changing your search or filters.'
                      : 'Create a ticket to keep track of a request.'}
                  </span>
                  {!isAdmin && !tickets.length && !search && status === 'all' && priority === 'all' && (
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => setCreateModalOpen(true)}
                    >
                      Create your first ticket <Plus size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          <footer className="footer">DevTicket <span>·</span> Simple ticket tracking</footer>
        </div>
      </main>

      <TicketModal
        mode={modalMode}
        form={modalForm}
        setForm={setModalForm}
        onSubmit={submitModal}
        onClose={closeModal}
        saving={saving}
      />
    </div>
  )
}
