import { forwardRef, useImperativeHandle, useRef, useMemo } from 'react';
import { useLanguage } from '../providers/LanguageProvider';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printBariCertificatePdf({
  userName = 'Explorer',
  totalPoints = 0,
  completedCount = 0,
  totalQuests = 10,
  rank = 'Visitor',
  lang = 'en',
  labels = {},
}) {
  const win = window.open('', '_blank', 'width=900,height=650');
  if (!win) return;

  const isRtl = lang === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';

  const kicker = labels.kicker || 'REPUBBLICA DELLE ORECCHIETTE • BARI VECCHIA';
  const title = labels.title || 'BariQuest Certificate of Mastery';
  const body =
    labels.body ||
    `${escapeHtml(userName)} has completed the BariQuest journey with ${Number(totalPoints)} pts (${Number(completedCount)}/${Number(totalQuests)} stamps) and earned the rank of ${escapeHtml(rank)}.`;
  const signature = labels.signature || 'Comitato di Bari Vecchia';

  win.document.write(`
    <!doctype html>
    <html lang="${escapeHtml(lang)}" dir="${dir}">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          body {
            font-family: Georgia, serif;
            background: #f8f5f0;
            padding: 32px;
            color: #2b241d;
            direction: ${dir};
          }
          .sheet {
            max-width: 780px;
            margin: 0 auto;
            background: #fffdf9;
            border: 3px double #c05a37;
            border-radius: 14px;
            padding: 36px;
            text-align: center;
          }
          .kicker {
            font-size: 0.85rem;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: #6b5e52;
            font-weight: 700;
          }
          h1 { margin: 10px 0; font-size: 2rem; }
          .name {
            font-size: 2.1rem;
            color: #c05a37;
            border-bottom: 2px solid #e6dccb;
            display: inline-block;
            padding: 0 24px 6px;
            margin: 12px 0;
          }
          .meta {
            margin-top: 10px;
            font-size: 0.95rem;
            color: #6b5e52;
          }
          .sig {
            margin-top: 28px;
            font-style: italic;
            color: #2b241d;
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="kicker">${escapeHtml(kicker)}</div>
          <h1>${escapeHtml(title)}</h1>
          <div class="name">${escapeHtml(userName)}</div>
          <p>${escapeHtml(body)}</p>
          <div class="meta">${Number(completedCount)}/${Number(totalQuests)} • ${escapeHtml(rank)}</div>
          <div class="sig">${escapeHtml(signature)}</div>
        </div>
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

const BariCertificate = forwardRef(function BariCertificate(
  {
    userName = 'Explorer',
    totalPoints = 0,
    completedCount = 0,
    totalQuests = 10,
    rank = 'Visitor',
    onClose,
  },
  ref
) {
  const { lang, t } = useLanguage();
  const sheetRef = useRef(null);

  const certLabels = useMemo(() => {
    const bodyText = t('certificateBody', {
      name: userName,
      points: totalPoints,
      completed: completedCount,
      total: totalQuests,
      rank,
    });

    return {
      kicker: t('certificateKicker') || 'REPUBBLICA DELLE ORECCHIETTE • BARI VECCHIA',
      title: t('certificateTitle') || 'BariQuest Certificate of Mastery',
      body: bodyText,
      signature: t('certificateSignature') || 'Comitato di Bari Vecchia',
    };
  }, [t, userName, totalPoints, completedCount, totalQuests, rank]);

  useImperativeHandle(
    ref,
    () => ({
      printPdf: () => {
        printBariCertificatePdf({
          userName,
          totalPoints,
          completedCount,
          totalQuests,
          rank,
          lang,
          labels: certLabels,
        });
      },
    }),
    [userName, totalPoints, completedCount, totalQuests, rank, lang, certLabels]
  );

  const isRtl = lang === 'ar';

  return (
    <section
      id="bari-certificate-section"
      className="bq-cert-wrap"
      dir={isRtl ? 'rtl' : 'ltr'}
      ref={sheetRef}
    >
      <div className="bq-cert-card">
        <div className="bq-cert-kicker">{certLabels.kicker}</div>
        <h2 className="bq-cert-title">{certLabels.title}</h2>
        <div className="bq-cert-name">{userName}</div>
        <p className="bq-cert-body">{certLabels.body}</p>
        <p className="bq-cert-subtitle">
          {t('certificateCertifiedBy') || `${completedCount}/${totalQuests} • ${rank}`}
        </p>
        <div className="bq-cert-sig">{certLabels.signature}</div>

        <div className="bq-cert-actions">
          <button
            type="button"
            className="bq-btn-game"
            onClick={() =>
              printBariCertificatePdf({
                userName,
                totalPoints,
                completedCount,
                totalQuests,
                rank,
                lang,
                labels: certLabels,
              })
            }
          >
            {t('printCertificateBtn') || 'Print / Save PDF'}
          </button>
          {onClose && (
            <button type="button" className="bq-sfx-btn" onClick={onClose}>
              {t('closeBtn') || 'Close'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
});

export default BariCertificate;