'use client'

import { useEffect } from 'react'

type Props = {
  contactsText: string
  contactsQrUrl: string | null
  onClose: () => void
}

export default function ContactsModal({ contactsText, contactsQrUrl, onClose }: Props) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [onClose])

  const lines = contactsText.split('\n').filter(l => l.trim())

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '480px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">📞 Контакты</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body" style={{ padding: '24px 28px' }}>
          {/* Текстовые строки */}
          <div style={{ marginBottom: '20px' }}>
            {lines.map((line, i) => (
              <div
                key={i}
                style={{
                  fontSize: '15px',
                  color: 'var(--text)',
                  padding: '12px 0',
                  borderBottom: i < lines.length - 1 ? '1px solid var(--border)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <span style={{ fontSize: '20px' }}>{line.includes('@') ? '📧' : line.includes('+') ? '📱' : line.includes('ул') || line.includes('д.') ? '📍' : '•'}</span>
                <span style={{ whiteSpace: 'pre-wrap' }}>{line}</span>
              </div>
            ))}
          </div>

          {/* QR-код */}
          {contactsQrUrl && (
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Отсканируйте QR-код
              </div>
              <img
                src={contactsQrUrl}
                alt="QR-код"
                style={{
                  maxWidth: '200px',
                  height: 'auto',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  padding: '12px',
                  background: 'white',
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
