'use client'

import { useEffect, useState } from 'react'

type AccessibilitySettings = {
  textSize: number
  highContrast: boolean
  underlineLinks: boolean
  readableFont: boolean
  reduceMotion: boolean
}

export const defaultSettings: AccessibilitySettings = {
  textSize: 0,
  highContrast: false,
  underlineLinks: false,
  readableFont: false,
  reduceMotion: false,
}

const storageKey = 'meraba-accessibility-settings'

function applySettings(settings: AccessibilitySettings) {
  const root = document.documentElement

  root.dataset.a11yText = settings.textSize === -1 ? 'small'
    : settings.textSize === 1 ? 'large' : settings.textSize === 2 ? 'larger' : 'normal'
  root.dataset.a11yContrast = String(settings.highContrast)
  root.dataset.a11yLinks = String(settings.underlineLinks)
  root.dataset.a11yReadable = String(settings.readableFont)
  root.dataset.a11yMotion = String(settings.reduceMotion)
}

function loadSettings(): AccessibilitySettings {
  if (typeof window === 'undefined') return defaultSettings

  try {
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) return defaultSettings
    const value = JSON.parse(saved)
    return {
      textSize: [-1, 0, 1, 2].includes(value?.textSize) ? value.textSize : 0,
      highContrast: value?.highContrast === true,
      underlineLinks: value?.underlineLinks === true,
      readableFont: value?.readableFont === true,
      reduceMotion: value?.reduceMotion === true,
    }
  } catch {
    return defaultSettings
  }
}

// Both headers share the saved preferences with the original tools.
export function useAccessibilitySettings() {
  const [settings, setSettings] = useState<AccessibilitySettings>(loadSettings)

  useEffect(() => {
    applySettings(settings)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(settings))
    } catch {
      // Browsers may block persistent storage in a local or private view.
    }
  }, [settings])

  return [settings, setSettings] as const
}

