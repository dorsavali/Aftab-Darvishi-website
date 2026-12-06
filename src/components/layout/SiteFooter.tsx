export function SiteFooter() {
  return (
    <footer className="relative z-10 bg-primary-accent px-page-mobile py-12 text-white lg:px-page-desktop lg:py-[1.375rem]">
      <div className="type-caption flex flex-col items-start gap-y-5 lg:flex-row lg:items-center lg:gap-x-11 lg:gap-y-0">
        <div className="flex shrink-0 items-center gap-6 lg:gap-4" aria-label="Social media">
          <a
            aria-label="YouTube"
            className="transition-colors duration-200 hover:text-secondary-accent"
            href="https://www.youtube.com/@aftabdarvishi"
            rel="noreferrer"
            target="_blank"
          >
            <svg
              aria-hidden="true"
              className="h-[35px] w-12 lg:h-[18px] lg:w-[26px]"
              viewBox="0 0 26 18"
            >
              <path
                d="M25.43 2.82A3.22 3.22 0 0 0 23.17.55C21.17 0 13 0 13 0S4.83 0 2.83.55A3.22 3.22 0 0 0 .57 2.82C0 4.82 0 9 0 9s0 4.18.57 6.18a3.22 3.22 0 0 0 2.26 2.27C4.83 18 13 18 13 18s8.17 0 10.17-.55a3.22 3.22 0 0 0 2.26-2.27C26 13.18 26 9 26 9s0-4.18-.57-6.18ZM10.4 12.86V5.14L17.15 9l-6.75 3.86Z"
                fill="currentColor"
              />
            </svg>
          </a>
          <a
            aria-label="Instagram"
            className="transition-colors duration-200 hover:text-secondary-accent"
            href="https://www.instagram.com/aftab.darvishi/"
            rel="noreferrer"
            target="_blank"
          >
            <svg aria-hidden="true" className="size-8 lg:size-5" viewBox="0 0 20 20">
              <rect
                fill="none"
                height="17"
                rx="4.25"
                stroke="currentColor"
                strokeWidth="2"
                width="17"
                x="1.5"
                y="1.5"
              />
              <circle cx="10" cy="10" fill="none" r="4" stroke="currentColor" strokeWidth="2" />
              <circle cx="15.4" cy="4.7" fill="currentColor" r="1.15" />
            </svg>
          </a>
        </div>

        <span aria-hidden="true" className="hidden h-5 w-px shrink-0 bg-white lg:block" />
        <p className="shrink-0">All Rights Reserved For Aftab Darvishi</p>
        <span aria-hidden="true" className="hidden h-5 w-px shrink-0 bg-white lg:block" />

        <p className="flex shrink-0 items-center gap-5">
          <span>Designed By</span>
          <a
            className="underline underline-offset-2 transition-colors duration-200 hover:text-secondary-accent"
            href="https://no-land.studio"
            rel="noreferrer"
            target="_blank"
          >
            No-Land Studio
          </a>
        </p>
      </div>
    </footer>
  )
}
