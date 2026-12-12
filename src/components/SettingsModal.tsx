'use client'

import { useState, useEffect } from 'react'

type SettingsState = {
  cafeName: string
  cafeSubtitle: string
  currencySymbol: string
  showUnavailableItems: boolean
  contactsText: string
  contactsQrUrl: string | null
}

type Props = {
  settings: SettingsState
  onSave: (settings: SettingsState) => void
  onClose: () => void
  showToast: (msg: string, type?: string) => void
}

export default function SettingsModal({ settings, onSave, onClose, showToast }: Props) {
  const [cafeName, setCafeName] = useState(settings.cafeName)
  const [cafeSubtitle, setCafeSubtitle] = useState(settings.cafeSubtitle)
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol)
  const [showUnavailableItems, setShowUnavailableItems] = useState(settings.showUnavailableItems)
  const [contactsText, setContactsText] = useState(settings.contactsText)
  const [contactsQrUrl, setContactsQrUrl] = useState(settings.contactsQrUrl)
  const [saving, setSaving] = useState(false)
  const [showQrUpload, setShowQrUpload] = useState(false)

  useEffect(() => {
    setCafeName(settings.cafeName)
    setCafeSubtitle(settings.cafeSubtitle)
    setCurrencySymbol(settings.currencySymbol)
    setShowUnavailableItems(settings.showUnavailableItems)
    setContactsText(settings.contactsText)
    setContactsQrUrl(settings.contactsQrUrl)
  }, [settings])

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showToast('⚠️ Загрузите изображение', 'error')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast('⚠️ Размер не более 2 МБ', 'error')
      return
    }

    const reader = new FileReader()
    reader.onload = (evt) => {
      setContactsQrUrl(evt.target?.result as string)
      showToast('✅ QR-код загружен')
    }
    reader.readAsDataURL(file)
  }

  function handleSave() {
    if (!cafeName.trim()) {
      showToast('⚠️ Введите название заведения', 'error')
      return
    }

    setSaving(true)
    onSave({
      cafeName: cafeName.trim(),
      cafeSubtitle: cafeSubtitle.trim() || 'Электронное меню',
      currencySymbol: currencySymbol.trim() || '₽',
      showUnavailableItems,
      contactsText: contactsText.trim() || settings.contactsText,
      contactsQrUrl,
    })
    setSaving(false)
  }

  return (
    <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">⚙️ Настройки сайта</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Название заведения</label>
            <input className="form-input" value={cafeName} onChange={e => setCafeName(e.target.value)} placeholder="Кофейня" />
          </div>
          <div className="form-group">
            <label className="form-label">Подзаголовок</label>
            <input className="form-input" value={cafeSubtitle} onChange={e => setCafeSubtitle(e.target.value)} placeholder="Электронное меню" />
          </div>
          <div className="form-group">
            <label className="form-label">Валюта</label>
            <input className="form-input" value={currencySymbol} onChange={e => setCurrencySymbol(e.target.value)} placeholder="₽" />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              id="show-unavailable"
              type="checkbox"
              checked={showUnavailableItems}
              onChange={e => setShowUnavailableItems(e.target.checked)}
              style={{ width: 18, height: 18, cursor: 'pointer' }}
            />
            <label htmlFor="show-unavailable" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
              Показывать отсутствующие блюда
            </label>
          </div>

          {/* Контакты */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', marginTop: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text)', marginBottom: '12px' }}>📞 Контакты</h3>
            
            <div className="form-group">
              <label className="form-label">Текст контактов (строки через Enter)</label>
              <textarea
                className="form-textarea"
                value={contactsText}
                onChange={e => setContactsText(e.target.value)}
                placeholder={'📱 +7 (999) 123-45-67\n📧 info@cafe.ru\n📍 Улица Кофе, д.5'}
                style={{ height: '120px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">QR-код</label>
              <div style={{ marginBottom: '12px' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowQrUpload(!showQrUpload)}
                  style={{ width: '100%' }}
                >
                  {contactsQrUrl ? '📷 Заменить QR-код' : '📷 Загрузить QR-код'}
                </button>
              </div>
              {showQrUpload && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrUpload}
                  style={{ display: 'block', marginBottom: '12px' }}
                />
              )}
              {contactsQrUrl && (
                <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
                  <img
                    src={contactsQrUrl}
                    alt="QR-код"
                    style={{
                      maxWidth: '120px',
                      height: 'auto',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      padding: '8px',
                      background: 'white',
                    }}
                  />
                  <button
                    onClick={() => setContactsQrUrl(null)}
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '2px',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: 'var(--danger)',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" /> : '💾 Сохранить'}
          </button>
        </div>
      </div>
    </div>
  )
}
