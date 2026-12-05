import { X } from 'lucide-react'

export default function TicketModal({
  mode,
  form,
  setForm,
  onSubmit,
  onClose,
  saving,
}) {
  if (!mode) return null

  const isEditing = mode === 'edit'
  const updateField = (field, value) =>
    setForm(currentForm => ({ ...currentForm, [field]: value }))

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="modal">
        <div className="modal-head">
          <div>
            <span className="eyebrow">
              {isEditing ? 'EDIT TICKET' : 'NEW REQUEST'}
            </span>
            <h2>{isEditing ? 'Update ticket' : 'Create a ticket'}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close ticket form"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <label>
            Title
            <input
              autoFocus
              required
              maxLength="120"
              placeholder="What needs attention?"
              value={form.title}
              onChange={event => updateField('title', event.target.value)}
            />
          </label>

          <label>
            Description <span className="optional">Optional</span>
            <textarea
              rows="4"
              placeholder="Add a few details…"
              value={form.description}
              onChange={event => updateField('description', event.target.value)}
            />
          </label>

          <label>
            Priority
            <select
              value={form.priority}
              onChange={event => updateField('priority', event.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          {isEditing && (
            <label>
              Status
              <select
                value={form.status}
                onChange={event => updateField('status', event.target.value)}
              >
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="primary" disabled={saving}>
              {saving
                ? isEditing
                  ? 'Saving…'
                  : 'Creating…'
                : isEditing
                  ? 'Save changes'
                  : 'Create ticket'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
