import {
  ChevronDown,
  Pencil,
  Ticket,
  Trash2,
} from 'lucide-react'

const statusLabels = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
}

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export default function TicketRow({
  ticket,
  index,
  onStatus,
  onDelete,
  onEdit,
  isAdmin,
}) {
  const createdDate = new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ticket.created_at))

  return (
    <article className="ticket-row">
      <div className="ticket-title-cell">
        <span className="row-index">{String(index + 1).padStart(2, '0')}</span>
        <span className="ticket-symbol">
          <Ticket size={16} />
        </span>
        <div className="ticket-title">
          <strong>{ticket.title}</strong>
          <span>{ticket.description || 'No description'}</span>
          {isAdmin && (
            <small className="owner-id" title={ticket.user_id}>
              Owner {ticket.user_id.slice(0, 8)}
            </small>
          )}
        </div>
      </div>

      <div className="row-status">
        <div className="row-status-current">
          <span className={`status-dot ${ticket.status}`} />
          {isAdmin ? (
            <>
              <select
                aria-label="Ticket status"
                value={ticket.status}
                onChange={event => onStatus(ticket.id, event.target.value)}
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} />
            </>
          ) : (
            <span className="row-status-label">{statusLabels[ticket.status]}</span>
          )}
        </div>

        {!isAdmin && ticket.status !== 'open' && (
          <button
            className="quick-status-button open-action"
            type="button"
            title="Reopen ticket"
            aria-label={`Reopen ${ticket.title}`}
            onClick={() => onStatus(ticket.id, 'open')}
          >
            Open
          </button>
        )}
      </div>

      <div>
        <span className={`priority ${ticket.priority}`}>
          <i />
          {priorityLabels[ticket.priority]}
        </span>
      </div>

      <span className="created-date">{createdDate}</span>

      <div className="row-actions">
        <button
          className="row-edit"
          type="button"
          title="Edit ticket"
          aria-label={`Edit ${ticket.title}`}
          onClick={() => onEdit(ticket)}
        >
          <Pencil size={14} />
        </button>
        <button
          className="row-delete"
          type="button"
          title="Delete ticket"
          aria-label={`Delete ${ticket.title}`}
          onClick={() => onDelete(ticket.id)}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  )
}
