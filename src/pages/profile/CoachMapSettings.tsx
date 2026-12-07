import { useState } from 'react'
import { Notice, State } from '../../components/ui/Feedback'
import { useRemote } from '../../hooks/useRemote'
import { api, json } from '../../services/api'
import { message } from '../../utils/errors'

type Location = { lat: number; lon: number }

export function CoachMapSettings() {
  const saved = useRemote<{ location: Location | null }>('/map/location')
  const agreement = useRemote<{ consents: { purpose: string; granted: boolean }[] }>('/privacy/consents')
  const sharing = agreement.data?.consents?.some((consent) => consent.purpose === 'location' && consent.granted)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      await action()
      await Promise.all([saved.reload(), agreement.reload()])
    } catch (cause) {
      setError(message(cause))
    } finally {
      setBusy(false)
    }
  }

  function locate() {
    void run(async () => {
      if (!navigator.geolocation) throw new Error('Geolocalizacao indisponivel neste navegador.')
      const { coords } = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, () => reject(
          new Error('Nao foi possivel obter a regiao. Confira a permissao de localizacao do navegador.'),
        ), { enableHighAccuracy: false, timeout: 10_000 }),
      )
      await api('/map/location', json('PUT', {
        lat: Math.round(coords.latitude * 10) / 10,
        lon: Math.round(coords.longitude * 10) / 10,
      }))
      setSuccess('Regiao aproximada salva.')
    })
  }

  return (
    <section className="live-panel coach-map-settings" aria-labelledby="coach-region-title">
      <h3 id="coach-region-title">Minha regiao no mapa</h3>
      <p>Autorize o compartilhamento para que atletas compativeis vejam sua regiao aproximada na busca. O navegador pede uma permissao separada para obter a regiao.</p>
      <State {...agreement} retry={agreement.reload} />
      <State {...saved} retry={saved.reload} />
      <Notice error={error} success={success} />
      {agreement.data?.consents && saved.data && (
        <div className="live-form">
          <label>
            <input type="checkbox" checked={Boolean(sharing)} disabled={busy}
              onChange={(event) => {
                const granted = event.target.checked
                void run(async () => {
                  await api('/privacy/consents', json('PUT', { purpose: 'location', granted }))
                  setSuccess(granted ? 'Compartilhamento autorizado. Escolha quando salvar sua regiao.' : 'Compartilhamento revogado e regiao removida.')
                })
              }} />
            {' '}Compartilhar regiao aproximada
          </label>
          <button type="button" className="button button--outline" onClick={locate} disabled={!sharing || busy}>
            {saved.data.location ? 'Atualizar minha regiao' : 'Usar minha localizacao aproximada'}
          </button>
          <p role="status">{saved.data.location ? 'Regiao compartilhada na busca de treinadores.' : 'Nenhuma regiao compartilhada.'}</p>
        </div>
      )}
    </section>
  )
}
