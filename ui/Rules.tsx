'use client'

import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { actionCards } from '../content/actionCards.ts'
import type { Locale } from '../i18n/locales.ts'

const SECTIONS = [
  { id: 'idea', shots: ['table-round'] },
  { id: 'need', shots: ['table-lobby', 'phone-lobby'] },
  { id: 'dossier', shots: ['phone-dossier'], cards: true },
  { id: 'round', shots: ['phone-turn', 'phone-log'] },
  { id: 'vote', shots: ['phone-vote', 'table-vote'] },
  { id: 'exile', shots: ['phone-will'] },
  { id: 'finale', shots: ['table-finale'], scoring: true },
  { id: 'settings', shots: ['phone-settings'] },
  { id: 'tips', shots: [] },
] as const

/** One screenshot of the real app; phone shots are narrow, table shots wide. */
function Shot({ name, locale, caption }: { name: string; locale: Locale; caption: string }) {
  const phone = name.startsWith('phone')
  return (
    <figure className={`m-0 grid content-start gap-2 ${phone ? 'w-[min(240px,70%)]' : 'w-full'}`}>
      <Image
        unoptimized
        src={`/rules/${locale}/${name}.webp`}
        width={phone ? 390 : 1920}
        height={phone ? 844 : 1080}
        alt={caption}
        className="h-auto w-full rounded-[14px] border-2 border-edge"
      />
      <figcaption className="text-[14px] text-muted">{caption}</figcaption>
    </figure>
  )
}

/** The whole game on the home page: what it is, how a round goes, how it ends. Every section has a real screenshot. */
export function Rules({ last }: { last: ReactNode }) {
  const t = useTranslations('rules')
  const locale = useLocale() as Locale

  return (
    <section id="rules" aria-labelledby="rules-title" className="grid scroll-mt-4 gap-8">
      <div className="grid gap-2">
        <h2 id="rules-title" className="title m-0 text-[28px] lg:text-[40px]">
          {t('title')}
        </h2>
        <p className="m-0 max-w-[60ch] text-[17px]">{t('lead')}</p>
        <nav aria-label={t('title')} className="flex flex-wrap gap-2">
          {SECTIONS.map((section, index) => (
            <a key={section.id} href={`#rules-${section.id}`} className="sticker no-underline">
              {index + 1}. {t(`${section.id}.title`)}
            </a>
          ))}
        </nav>
      </div>

      {SECTIONS.map((section, index) => {
        const items = t.raw(`${section.id}.items`) as string[]
        return (
          <article key={section.id} id={`rules-${section.id}`} className="panel grid scroll-mt-4 gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-8 lg:p-6">
            <div className="grid content-start gap-3">
              <span className="mono text-[14px] text-muted">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="title m-0 text-[24px] lg:text-[32px]">{t(`${section.id}.title`)}</h3>
              <ul className="m-0 grid gap-2 pl-5 text-[17px]">
                {items.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {'scoring' in section && (
                <table className="w-full border-collapse text-[16px]">
                  <tbody>
                    {(t.raw('finale.scoring') as [string, string][]).map(([label, points]) => (
                      <tr key={label} className="border-t-2 border-edge">
                        <td className="py-2 pr-3">{label}</td>
                        <td className="mono py-2 text-right font-600">{points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {section.shots.length > 0 && (
              <div className="flex flex-wrap content-start items-start gap-4">
                {section.shots.map(shot => (
                  <Shot key={shot} name={shot} locale={locale} caption={t(`shots.${shot}`)} />
                ))}
              </div>
            )}
            {'cards' in section && (
              <div className="grid gap-3 lg:col-span-2">
                <h4 className="title m-0 text-[20px]">{t('actionsTitle')}</h4>
                <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {actionCards.map(card => (
                    <li key={card.id} className="rounded-[14px] border-2 border-edge p-3">
                      <b className="block">{card.title[locale]}</b>
                      <span className="text-[15px]">{card.text[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        )
      })}
      <div className="lg:max-w-[28rem]">{last}</div>
    </section>
  )
}
