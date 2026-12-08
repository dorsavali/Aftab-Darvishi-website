'use client'

import Link from 'next/link'
import { useRef } from 'react'

const menuItemClass =
  'block transition-colors duration-[240ms] ease-out [&:is(:hover,:active,:focus-visible)]:text-light-accent motion-reduce:transition-none'

export function SiteMenu({
  currentPage = 'home',
  overVideo,
}: {
  currentPage?: 'about' | 'contact' | 'discography' | 'home' | 'news' | 'works'
  overVideo: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  const iconColor = overVideo
    ? 'text-neutral-400/65 mix-blend-luminosity motion-reduce:text-white motion-reduce:mix-blend-normal'
    : 'text-primary-accent'

  function closeMenu() {
    dialog.current?.close()
  }

  return (
    <>
      <button
        aria-controls="site-menu"
        aria-haspopup="dialog"
        aria-label="Open menu"
        className={`grid size-11 shrink-0 cursor-pointer place-items-center lg:w-14 ${iconColor}`}
        onClick={() => dialog.current?.showModal()}
        type="button"
      >
        <span
          aria-hidden="true"
          className="block h-[34px] w-11 bg-current mask-contain mask-center mask-no-repeat [mask-image:url('/icons/menu-small.svg')] lg:h-[42px] lg:w-14 lg:[mask-image:url('/icons/menu.svg')]"
        />
      </button>

      <dialog
        aria-label="Site menu"
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[52%] min-w-44 max-w-none translate-x-full overflow-y-auto bg-menu px-4 pt-5 pb-8 text-white transition-[translate,display,overlay] transition-discrete duration-[550ms] ease-in-out backdrop:bg-transparent open:translate-x-0 starting:open:translate-x-full motion-reduce:transition-none lg:w-desktop-panel lg:px-6 lg:pt-8"
        id="site-menu"
        ref={dialog}
      >
        <button
          aria-label="Close menu"
          className="-ml-2 grid h-11 w-12 cursor-pointer place-items-center lg:w-14"
          onClick={closeMenu}
          type="button"
        >
          <span
            aria-hidden="true"
            className="block h-7 w-12 bg-current mask-contain mask-center mask-no-repeat [mask-image:url('/icons/close-small.svg')] lg:h-[37px] lg:w-14 lg:[mask-image:url('/icons/close.svg')]"
          />
        </button>

        <nav aria-label="Main navigation" className="mt-5 lg:mt-7">
          <ul className="type-menu flex flex-col gap-7 lg:gap-9">
            <li>
              <Link
                aria-current={currentPage === 'home' ? 'page' : undefined}
                className={menuItemClass}
                href="/"
                onClick={closeMenu}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                aria-current={currentPage === 'about' ? 'page' : undefined}
                className={menuItemClass}
                href="/about"
                onClick={closeMenu}
              >
                About
              </Link>
            </li>
            <li>
              <Link
                aria-current={currentPage === 'works' ? 'page' : undefined}
                className={menuItemClass}
                href="/works"
                onClick={closeMenu}
              >
                Works
              </Link>
            </li>
            <li>
              <Link
                aria-current={currentPage === 'discography' ? 'page' : undefined}
                className={menuItemClass}
                href="/discography"
                onClick={closeMenu}
              >
                Discography
              </Link>
            </li>
            <li>
              <Link
                aria-current={currentPage === 'news' ? 'page' : undefined}
                className={menuItemClass}
                href="/news"
                onClick={closeMenu}
              >
                News
              </Link>
            </li>
            <li>
              <Link
                aria-current={currentPage === 'contact' ? 'page' : undefined}
                className={menuItemClass}
                href="/contact"
                onClick={closeMenu}
              >
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </dialog>
    </>
  )
}
