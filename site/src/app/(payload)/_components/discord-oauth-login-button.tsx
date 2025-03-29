'use client'

import qs from 'qs'

export const DiscordOAuthLoginButton: React.FC = () => {
  const state = { adminPanel: true }

  return (
    <a href={`/api/users/oauth/discord?state=${encodeURIComponent(qs.stringify(state))}`}>
      <button
        className="btn btn--icon-style-without-border btn--size-large btn--withoutPopup btn--style-primary btn--withoutPopup"
        style={{ width: '100%' }}
      >
        Continue With Discord
      </button>
    </a>
  )
}
