import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function LandingPage() {
  const { search, hash } = useLocation()
  useEffect(() => {
    const section = hash === '#como-funciona' ? '#jornada' : hash
    window.location.replace('/inicio/index.html' + search + section)
  }, [search, hash])

  return null
}
