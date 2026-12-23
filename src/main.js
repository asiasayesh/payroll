import '@fontsource/baloo-2'
import '@fontsource/baloo-2/700.css'
import '@fontsource/bungee'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/600.css'
import '@fontsource/jetbrains-mono/700.css'
import '@styles'

import { addCollection } from '@iconify/svelte/dist/offline-functions.js'
import tabler from '@iconify-json/tabler/icons.json'
import { mount } from 'svelte'
import App from './App.svelte'

const TABLER_ICON_NAMES = [
  'adjustments',
  'alert-circle',
  'alert-triangle',
  'arrow-left',
  'arrow-right',
  'calendar-check',
  'calculator',
  'check',
  'circle-check',
  'circle-minus',
  'clock',
  'clock-hour-4',
  'clock-plus',
  'device-floppy',
  'edit',
  'eye',
  'eye-closed',
  'file-text',
  'folder-open',
  'help-circle',
  'info-circle',
  'moon',
  'plus',
  'printer',
  'refresh',
  'settings',
  'sun',
  'trash',
  'users',
  'x',
]

const tablerCollection = {
  prefix: 'tabler',
  width: tabler.width,
  height: tabler.height,
  icons: Object.fromEntries(
    TABLER_ICON_NAMES.map(name => [name, tabler.icons[name]]).filter(([, icon]) => Boolean(icon)),
  ),
}

addCollection(tablerCollection)

const TEXT_TYPES = ['text', 'search', 'tel', 'url', 'email', 'password', 'number']
const TEXT_INPUT = `textarea, input:is(:not([type]), ${TEXT_TYPES.map(type => `[type=${type}]`).join(', ')})`
const PENDING = 'data-select'

const textInput = el => el?.matches?.(TEXT_INPUT) && el
const pendingInput = el => el?.matches?.(`[${PENDING}]`) && el
const select = input => input?.select()
const clearPending = () => document.querySelector(`[${PENDING}]`)?.removeAttribute(PENDING)

const markPending = input => {
  input?.setAttribute(PENDING, '')
  return input
}

const selectOnFocus = {
  focusin: ({ target }) => select(markPending(textInput(target))),
  mouseup: ({ target }) => select(pendingInput(target)),
  click: ({ target }) => select(pendingInput(target)),
  pointerdown: clearPending,
  focusout: clearPending,
}

Object.entries(selectOnFocus).map(([type, handler]) => document.addEventListener(type, handler, true))

mount(App, { target: document.getElementById('app') })
