'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  supabase,
  DEFAULT_SETTINGS,
  mapSiteSettings,
  type Category,
  type Item,
  type SiteSettings,
  type SiteSettingsState,
} from '@/lib/supabase'
import DetailModal from '@/components/DetailModal'
import PinModal from '@/components/PinModal'
import ItemModal from '@/components/ItemModal'
import CategoryModal from '@/components/CategoryModal'
import SettingsModal from '@/components/SettingsModal'
import ContactsModal from '@/components/ContactsModal'
import ConfirmModal from '@/components/ConfirmModal'
import Toast from '@/components/Toast'
import Snowfall from '@/components/Snowfall'

const FOOD_EMOJIS = ['☕','🍵','🥤','🍰','🥐','🍳','🍽️','🧁','🍹','🍴','🍕','🍔','🍟','🌭','🥗','🍩','🍪','🍦','🥪','🌮']

const testCategories: Category[] = [
  { id: 1, name: 'Кофе', icon: '☕', sort_order: 1, created_at: new Date().toISOString() },
  { id: 2, name: 'Чай', icon: '🍵', sort_order: 2, created_at: new Date().toISOString() },
  { id: 3, name: 'Напитки', icon: '🥤', sort_order: 3, created_at: new Date().toISOString() },
  { id: 4, name: 'Выпечка', icon: '🥐', sort_order: 4, created_at: new Date().toISOString() },
  { id: 5, name: 'Десерты', icon: '🍰', sort_order: 5, created_at: new Date().toISOString() },
]

const testItems: Item[] = [
  { id: 1, name: 'Эспрессо', description: 'Крепкий черный кофе', price: 120, category_id: 1, image_url: null, available: true, sort_order: 1, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 2, name: 'Капучино', description: 'Кофе с молочной пеной', price: 150, category_id: 1, image_url: null, available: true, sort_order: 2, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 3, name: 'Латте', description: 'Кофе с молоком', price: 160, category_id: 1, image_url: null, available: true, sort_order: 3, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 4, name: 'Американо', description: 'Эспрессо с горячей водой', price: 130, category_id: 1, image_url: null, available: true, sort_order: 4, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 5, name: 'Зелёный чай', description: 'Свежезаваренный зелёный чай', price: 100, category_id: 2, image_url: null, available: true, sort_order: 1, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 6, name: 'Чёрный чай', description: 'Крепкий чёрный чай', price: 100, category_id: 2, image_url: null, available: true, sort_order: 2, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 7, name: 'Апельсиновый фреш', description: 'Свежевыжатый апельсиновый сок', price: 180, category_id: 3, image_url: null, available: true, sort_order: 1, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 8, name: 'Смузи Манго', description: 'Питательный смузи с манго', price: 200, category_id: 3, image_url: null, available: true, sort_order: 2, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 9, name: 'Круассан', description: 'Хрустящий французский круассан', price: 110, category_id: 4, image_url: null, available: true, sort_order: 1, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 10, name: 'Булочка с изюмом', description: 'Мягкая булочка с сладким изюмом', price: 90, category_id: 4, image_url: null, available: true, sort_order: 2, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 11, name: 'Шоколадный торт', description: 'Нежный торт с тройным шоколадом', price: 250, category_id: 5, image_url: null, available: true, sort_order: 1, modifier_groups: [], created_at: new Date().toISOString() },
  { id: 12, name: 'Маффин черника', description: 'Маффин с ароматной черникой', price: 140, category_id: 5, image_url: null, available: true, sort_order: 2, modifier_groups: [], created_at: new Date().toISOString() },
]

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [currentCategory, setCurrentCategory] = useState<number | null>(null)
  const [mode, setMode] = useState<'view' | 'edit'>('view')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [detailItem, setDetailItem] = useState<Item | null>(null)
  const [editItem, setEditItem] = useState<Item | null | undefined>(undefined) // undefined = closed
  const [showPin, setShowPin] = useState(false)
  const [showCatModal, setShowCatModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showContacts, setShowContacts] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Item | null>(null)
  const [toast, setToast] = useState<{msg: string; type?: string} | null>(null)
  const [scrollTop, setScrollTop] = useState(false)
  const [settings, setSettings] = useState<SiteSettingsState>(DEFAULT_SETTINGS)
  const [cupEmoji, setCupEmoji] = useState('☕')
  const [cupAnimating, setCupAnimating] = useState(false)
  const [loading, setLoading] = useState(true)
  const mainRef = useRef<HTMLDivElement>(null)
  const cupTapsRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 })

  // Тройной тап по эмодзи в шапке открывает админку
  function handleCupTap() {
    const now = Date.now()
    const t = cupTapsRef.current
    t.count = now - t.last < 600 ? t.count + 1 : 1
    t.last = now
    if (t.count >= 3) {
      t.count = 0
      requestEditMode()
    }
  }

  const showToast = useCallback((msg: string, type?: string) => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2500)
  }, [])

  // Загрузка данных напрямую из Supabase
  const loadData = useCallback(async () => {
    // Проверяем наличие валидных Supabase переменных
    const hasValidKeys = process.env.NEXT_PUBLIC_SUPABASE_URL &&
                         !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder') &&
                         process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
                         !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('placeholder')

    if (!hasValidKeys) {
      // Supabase не настроен — используем тестовые данные
      setCategories(testCategories)
      setItems(testItems)
      setSettings(DEFAULT_SETTINGS)
      setLoading(false)
      return
    }

    try {
      const [{ data: cats }, { data: its }, { data: settingsRow }] = await Promise.all([
        supabase.from('categories').select('*').order('sort_order'),
        supabase.from('items').select('*').order('sort_order'),
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      ])

      setCategories((cats && cats.length > 0) ? (cats as Category[]) : testCategories)
      setItems((its && its.length > 0) ? (its as Item[]) : testItems)
      setSettings(mapSiteSettings(settingsRow as SiteSettings | null))
    } catch (error) {
      console.warn('Supabase error, using fallback data:', error)
      setCategories(testCategories)
      setItems(testItems)
      setSettings(DEFAULT_SETTINGS)
    } finally {
      setLoading(false)
    }
  }, [])

  // Если в базе нет категорий (показаны тестовые данные), записываем их в Supabase,
  // чтобы у блюд были реальные category_id и сохранение не падало на внешнем ключе
  const seedIfEmpty = useCallback(async () => {
    try {
      const { count } = await supabase.from('categories').select('id', { count: 'exact', head: true })
      if ((count ?? 0) > 0) return false
      const { data: newCats, error: cErr } = await supabase
        .from('categories')
        .insert(testCategories.map(({ name, icon, sort_order }) => ({ name, icon, sort_order })))
        .select()
      if (cErr || !newCats) return false
      const idMap = new Map<number, number>()
      testCategories.forEach(tc => {
        const real = newCats.find((c: Category) => c.name === tc.name)
        if (real) idMap.set(tc.id, real.id)
      })
      await supabase.from('items').insert(
        testItems.map(({ name, description, price, category_id, image_url, available, sort_order, modifier_groups }) => ({
          name, description, price, category_id: idMap.get(category_id), image_url, available, sort_order, modifier_groups,
        })).filter(i => i.category_id)
      )
      return true
    } catch {
      return false
    }
  }, [])

  useEffect(() => {
    loadData()
    
    // Проверяем наличие валидных Supabase ключей перед попыткой auth
    const hasValidKeys = process.env.NEXT_PUBLIC_SUPABASE_URL &&
                         !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder') &&
                         process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
                         !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('placeholder')
    
    if (!hasValidKeys) {
      // Supabase не настроен, режим редактирования недоступен
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setIsAuthenticated(Boolean(data.session))
      if (data.session) seedIfEmpty().then(done => { if (done) loadData() })
    }).catch(() => {
      // Ошибка подключения к auth
    })
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const authed = Boolean(session)
      setIsAuthenticated(authed)
      if (authed) setTimeout(() => { seedIfEmpty().then(done => { if (done) loadData() }) }, 0)
      if (!authed) setMode('view')
    })
    return () => subscription?.unsubscribe()
  }, [loadData, seedIfEmpty])

  const saveSettings = async (next: SiteSettingsState) => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .upsert(
          {
            id: 1,
            cafe_name: next.cafeName,
            cafe_subtitle: next.cafeSubtitle,
            currency_symbol: next.currencySymbol,
            show_unavailable_items: next.showUnavailableItems,
            contacts_text: next.contactsText,
            contacts_qr_url: next.contactsQrUrl,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        )
        .select()
        .single()

      if (!error && data) {
        setSettings(mapSiteSettings(data as SiteSettings))
        setShowSettings(false)
        showToast('✅ Настройки сайта сохранены', 'success')
      } else {
        showToast('❌ Ошибка сохранения настроек: ' + (error?.message || 'нет прав'), 'error')
      }
    } catch (err) {
      showToast('❌ Supabase недоступен', 'error')
    }
  }

  // Анимация эмодзи в хедере
  useEffect(() => {
    let idx = 0
    const interval = setInterval(() => {
      setCupAnimating(true)
      setTimeout(() => {
        idx = (idx + 1) % FOOD_EMOJIS.length
        setCupEmoji(FOOD_EMOJIS[idx])
        setCupAnimating(false)
      }, 300)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const filteredItems = items
    .filter(i => currentCategory === null || i.category_id === currentCategory)
    .filter(i => settings.showUnavailableItems || i.available)

  const handleDeleteItem = async () => {
    if (!confirmDelete) return
    const { error } = await supabase.from('items').delete().eq('id', confirmDelete.id)
    if (!error) {
      setItems(prev => prev.filter(i => i.id !== confirmDelete.id))
      showToast('🗑️ Позиция удалена')
    } else {
      showToast('Ошибка удаления: ' + error.message, 'error')
    }
    setConfirmDelete(null)
  }

  const handleSaveItem = (item: Item) => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.id === item.id)
      const next = idx >= 0 ? [...prev.slice(0, idx), item, ...prev.slice(idx + 1)] : [...prev, item]
      return next.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    })
    setEditItem(undefined)
    showToast('✅ Сохранено')
  }

  const handleSaveCategories = (cats: Category[]) => {
    setCategories(cats)
    setShowCatModal(false)
    showToast('✅ Категории сохранены')
  }

  function requestEditMode() {
    if (mode === 'edit') { setMode('view'); return }
    if (isAuthenticated) {
      setMode('edit')
      return
    }
    setShowPin(true)
  }

  function onPinSuccess() {
    setShowPin(false)
    setIsAuthenticated(true)
    setMode('edit')
    loadData()
    showToast('✏️ Режим редактирования включён', 'success')
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    setMode('view')
    showToast('Вы вышли из режима редактора')
  }

  const catIcon = (id: number) => categories.find(c => c.id === id)?.icon || '🍽️'

  return (
    <>
      <Snowfall />
      {/* HEADER */}
      <header className="header">
        <div className="header-logo">
          <span
            id="header-cup"
            className={`cup${cupAnimating ? ' animating' : ''}`}
            onClick={handleCupTap}
            role="presentation"
            style={{ cursor: 'default', userSelect: 'none' }}
          >{cupEmoji}</span>
          <div>
            <div className="name">{settings.cafeName}</div>
            <div className="sub">{settings.cafeSubtitle}</div>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-mode" onClick={() => setShowContacts(true)} title="Контакты">
            <span>📞</span> Контакты
          </button>
          {mode === 'edit' && (
            <>
              <button className="btn-mode" onClick={() => setShowSettings(true)}>
                <span>⚙</span> Настройки
              </button>
              <button className="btn-mode" onClick={handleSignOut} title="Выйти из аккаунта">
                <span>🚪</span> Выйти
              </button>
            </>
          )}
        </div>
      </header>

      {/* TABS */}
      <div className="tabs-wrap">
        <div className="tabs">
          <button className={`tab${currentCategory === null ? ' active' : ''}`} onClick={() => setCurrentCategory(null)}>
            ✨ Всё меню
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`tab${currentCategory === cat.id ? ' active' : ''}`}
              onClick={() => setCurrentCategory(cat.id)}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
          {mode === 'edit' && (
            <button className="tab-add-btn" onClick={() => setShowCatModal(true)} title="Управление категориями">⚙</button>
          )}
        </div>
      </div>

      {/* MAIN */}
      <main
        className="main"
        ref={mainRef}
        id="main-content"
        onScroll={e => setScrollTop((e.target as HTMLDivElement).scrollTop > 200)}
      >
        {loading ? (
          <div className="empty-state"><div className="spinner" /></div>
        ) : (
          <div className="menu-grid">
            {filteredItems.map(item => (
              <div
                key={item.id}
                className={`menu-card${mode === 'edit' ? ' edit-mode' : ''}`}
                onClick={() => mode !== 'edit' && setDetailItem(item)}
              >
                {item.image_url
                  ? <img className="card-img" src={item.image_url} alt={item.name} loading="lazy" />
                  : <div className="card-img-placeholder">{catIcon(item.category_id)}</div>
                }
                {!item.available && <span className="unavailable-badge">Нет в наличии</span>}
                {mode === 'edit' && (
                  <div className="card-edit-actions">
                    <button className="card-edit-btn btn-edit-item" onClick={e => { e.stopPropagation(); setEditItem(item) }}>✏</button>
                    <button className="card-edit-btn btn-delete-item" onClick={e => { e.stopPropagation(); setConfirmDelete(item) }}>✕</button>
                  </div>
                )}
                <div className="card-body">
                  <div className="card-title">{item.name}</div>
                  <div className="card-desc">{item.description}</div>
                  <div className="card-price">{item.price}<span>{settings.currencySymbol}</span></div>
                </div>
              </div>
            ))}

            {mode === 'edit' && (
              <div className="card-add" onClick={() => setEditItem(null)}>
                <span className="plus">+</span>
                <span className="label">Добавить позицию</span>
              </div>
            )}

            {filteredItems.length === 0 && mode !== 'edit' && (
              <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                <div className="emoji">☕</div>
                <p>В этой категории пока нет позиций</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* SCROLL TO TOP */}
      <button className={`scroll-top-btn${scrollTop ? ' visible' : ''}`} onClick={() => mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>

      {/* MODALS */}
      {detailItem && <DetailModal item={detailItem} catIcon={catIcon(detailItem.category_id)} currencySymbol={settings.currencySymbol} onClose={() => setDetailItem(null)} />}
      {showPin && <PinModal onSuccess={onPinSuccess} onClose={() => setShowPin(false)} />}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={saveSettings}
          onClose={() => setShowSettings(false)}
          showToast={showToast}
        />
      )}
      {showContacts && (
        <ContactsModal
          contactsText={settings.contactsText}
          contactsQrUrl={settings.contactsQrUrl}
          onClose={() => setShowContacts(false)}
        />
      )}
      {editItem !== undefined && (
        <ItemModal
          item={editItem}
          categories={categories}
          defaultCategoryId={currentCategory ?? undefined}
          onSave={handleSaveItem}
          onClose={() => setEditItem(undefined)}
          showToast={showToast}
          currencySymbol={settings.currencySymbol}
        />
      )}
      {showCatModal && (
        <CategoryModal
          categories={categories}
          onSave={handleSaveCategories}
          onClose={() => setShowCatModal(false)}
          showToast={showToast}
        />
      )}
      {confirmDelete && (
        <ConfirmModal
          text={`Удалить «${confirmDelete.name}»?`}
          sub="Это действие нельзя отменить"
          onOk={handleDeleteItem}
          onClose={() => setConfirmDelete(null)}
        />
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </>
  )
}
