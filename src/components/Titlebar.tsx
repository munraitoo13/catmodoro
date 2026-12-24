import { openUrl } from '@tauri-apps/plugin-opener'
import CloseIcon from '@mui/icons-material/Close'
import MinimizeIcon from '@mui/icons-material/Remove'
import PushPinIcon from '@mui/icons-material/PushPin'
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined'
import logo from '../assets/images/icon.svg'
import type { Translations } from '../i18n/translations'
import { closeWindow, minimizeWindow, toggleAlwaysOnTop } from '../lib/tauri'

interface TitlebarProps {
  alwaysOnTop: boolean
  t: Translations
}

export default function Titlebar({ alwaysOnTop, t }: TitlebarProps) {
  const handleOpenGitHub = () => {
    openUrl('https://github.com/munraitoo13').catch(console.error)
  }

  return (
    <div
      data-tauri-drag-region
      className="bg-transparent top-0 fixed w-screen h-10 flex items-center justify-between px-3 text-white z-50"
    >
      <button
        type="button"
        onClick={handleOpenGitHub}
        title={t.titlebar.github}
        aria-label={t.titlebar.github}
        className="w-5 h-5 hover:opacity-75 transition-opacity cursor-pointer"
      >
        <img src={logo} alt="Catmodoro" className="w-5 h-5 pointer-events-none" />
      </button>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            toggleAlwaysOnTop().catch(console.error)
          }}
          title={alwaysOnTop ? t.titlebar.unpin : t.titlebar.pin}
          aria-label={alwaysOnTop ? t.titlebar.unpin : t.titlebar.pin}
          className={`w-6 h-6 flex items-center justify-center scale-75 transition-opacity cursor-pointer ${
            alwaysOnTop ? 'opacity-100 text-red-400' : 'opacity-40 hover:opacity-80'
          }`}
        >
          {alwaysOnTop ? (
            <PushPinIcon className="!fill-red-400" />
          ) : (
            <PushPinOutlinedIcon />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            minimizeWindow().catch(console.error)
          }}
          title={t.titlebar.minimize}
          aria-label={t.titlebar.minimize}
          className="w-6 h-6 flex items-center justify-center hover:opacity-50 scale-75 transition-opacity cursor-pointer"
        >
          <MinimizeIcon />
        </button>

        <button
          type="button"
          onClick={() => {
            closeWindow().catch(console.error)
          }}
          title={t.titlebar.close}
          aria-label={t.titlebar.close}
          className="w-6 h-6 flex items-center justify-center scale-75 transition-opacity cursor-pointer group"
        >
          <CloseIcon className="group-hover:fill-red-500" />
        </button>
      </div>
    </div>
  )
}
