import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRemote } from '../../hooks/useRemote'
import { State } from '../ui/Feedback'

function PreviewDetails({ profilePath }: { profilePath: string }) {
  const remote = useRemote<{ preview: { name: string; bio: string; consultedCoaches: number | null } }>('/profiles/me/preview')
  return (
    <>
      <State {...remote} retry={remote.reload} />
      {remote.data && (
        <>
          <strong>{remote.data.preview.name}</strong>
          {remote.data.preview.bio && <p>{remote.data.preview.bio}</p>}
          {remote.data.preview.consultedCoaches !== null && (
            <p>Treinadores consultados: {remote.data.preview.consultedCoaches}</p>
          )}
        </>
      )}
      <Link className="live-link" to={profilePath}>Abrir meu perfil</Link>
    </>
  )
}

export function ProfilePreview({ name, initials, profilePath }: {
  name?: string
  initials: string
  profilePath: string
}) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  return (
    <div className="header-profile"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.stopPropagation()
          setOpen(false)
          trigger.current?.focus()
        }
      }}>
      <button type="button" ref={trigger} className="miguel-user"
        aria-label={name ? name + ': resumo do meu perfil' : 'Resumo do meu perfil'}
        aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => {
          trigger.current?.focus()
          setOpen(!open)
        }}>
        <span className="live-header-name">{name}</span>
        <span className="live-avatar" aria-hidden="true">{initials}</span>
      </button>
      {open && <section id={id} className="header-profile-details live-panel" aria-label="Resumo do perfil">
        <PreviewDetails profilePath={profilePath} />
      </section>}
    </div>
  )
}
