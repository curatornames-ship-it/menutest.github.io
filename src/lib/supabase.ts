import { createClient } from '@supabase/supabase-js'

// Используем fallback значения для статической сборки (SSG)
// Безопасно для деплоя на GitHub Pages - приложение работает без Supabase в режиме просмотра
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key-for-build'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: { id: number; name: string; icon: string; sort_order: number; created_at: string }
        Insert: { name: string; icon?: string; sort_order?: number }
        Update: { name?: string; icon?: string; sort_order?: number }
      }
      items: {
        Row: {
          id: number
          name: string
          description: string
          price: number
          category_id: number
          image_url: string | null
          available: boolean
          sort_order: number
          modifier_groups: ModifierGroup[]
          created_at: string
        }
        Insert: {
          name: string
          description?: string
          price: number
          category_id: number
          image_url?: string | null
          available?: boolean
          sort_order?: number
          modifier_groups?: ModifierGroup[]
        }
        Update: {
          name?: string
          description?: string
          price?: number
          category_id?: number
          image_url?: string | null
          available?: boolean
          sort_order?: number
          modifier_groups?: ModifierGroup[]
        }
      }
      site_settings: {
        Row: {
          id: number
          cafe_name: string
          cafe_subtitle: string
          currency_symbol: string
          show_unavailable_items: boolean
          contacts_text: string
          contacts_qr_url: string | null
          updated_at: string
        }
        Insert: {
          id?: number
          cafe_name?: string
          cafe_subtitle?: string
          currency_symbol?: string
          show_unavailable_items?: boolean
          contacts_text?: string
          contacts_qr_url?: string | null
          updated_at?: string
        }
        Update: {
          cafe_name?: string
          cafe_subtitle?: string
          currency_symbol?: string
          show_unavailable_items?: boolean
          contacts_text?: string
          contacts_qr_url?: string | null
          updated_at?: string
        }
      }
    }
  }
}

export type Category = Database['public']['Tables']['categories']['Row']
export type Item = Database['public']['Tables']['items']['Row']
export type SiteSettings = Database['public']['Tables']['site_settings']['Row']

export type SiteSettingsState = {
  cafeName: string
  cafeSubtitle: string
  currencySymbol: string
  showUnavailableItems: boolean
  contactsText: string
  contactsQrUrl: string | null
}

export type ModifierGroup = {
  id: number
  name: string
  type: 'single' | 'multiple'
  required: boolean
  options: { id: number; name: string; price: number }[]
}

export const DEFAULT_SETTINGS: SiteSettingsState = {
  cafeName: 'Кофейня',
  cafeSubtitle: 'Электронное меню',
  currencySymbol: '₽',
  showUnavailableItems: true,
  contactsText: '📱 +7 (999) 123-45-67\n📧 info@cafe.ru\n📍 Улица Кофе, д.5',
  contactsQrUrl: null,
}

export function mapSiteSettings(row: SiteSettings | null | undefined): SiteSettingsState {
  if (!row) return DEFAULT_SETTINGS
  return {
    cafeName: row.cafe_name || DEFAULT_SETTINGS.cafeName,
    cafeSubtitle: row.cafe_subtitle || DEFAULT_SETTINGS.cafeSubtitle,
    currencySymbol: row.currency_symbol || DEFAULT_SETTINGS.currencySymbol,
    showUnavailableItems: row.show_unavailable_items ?? DEFAULT_SETTINGS.showUnavailableItems,
    contactsText: row.contacts_text || DEFAULT_SETTINGS.contactsText,
    contactsQrUrl: row.contacts_qr_url || DEFAULT_SETTINGS.contactsQrUrl,
  }
}
