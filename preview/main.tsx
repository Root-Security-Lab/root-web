import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { FriendLinkDemo } from './FriendLinkDemo'

createRoot(document.getElementById('preview')!).render(
  <StrictMode>
    <FriendLinkDemo />
  </StrictMode>,
)
