import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useLanguage } from '../providers/LanguageProvider';

export function printBariCertificatePdf({
  userName = 'Explorer',
  totalPoints = 0,
  completedCount = 0,
  totalQuests = 10,
  rank = 'Visitor',
  labels = {},
}) {
  const win = window.open('', '_blank', 'width=900,height=650');
  if (!win) return;

  const kicker = labels.kicker || 'REPUBBLICA DELLE ORECCHIETTE • BARIVECCHIA';
  const title = labels.title || 'Official Certificate of BariQuest Mastery';
  const body =
    labels.body ||
    `has completed the BariQuest journey with ${Number(totalPoints)} pts (${Number(completedCount)}/${Number(totalQuests)} stamps) and earned the rank of ${String(rank)}.`;
  const signature = labels.signature || 'Comitato di Bari Vecchia';

  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Georgia, serif; background: #f8f5f0; padding: 32px; color: #2b241d; }
          .sheet { max-width: 780px; margin: 0 auto; background: #fffdf9; border: 3px double #c05a37; border-radius: 14px; padding: 36px; text-align: center; }
          h1 { margin: 8px 0; font-size: 2rem; }
          .name { font-size: 2.1rem; color: #c05a37; border-bottom: 2px solid #e6dccb; display: inline-block; padding: 0 24px 6px; margin: 12px 0; }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div>${kicker}</div>
          <h1>${title}</h1>
          <div class="name">${String(userName)}</div>
          <p>${body}</p>
          <div style="margin-top:24px;font-style:italic;">${signature}</div>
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
  const { t } = useLanguage();
  const sheetRef = useRef(null);
  const unlocked = (totalQuests > 0 && completedCount >= totalQuests) || totalPoints >= 600;

  const certLabels = {
    kicker: t('certificateKicker'),
    title: t('certificateTitle'),
    body: t('certificateBody', {
      points: totalPoints,
      stamps: completedCount,
      total: totalQuests,
      rank,
    }),
    signature: t('certificateSignature'),
  };

  useImperativeHandle(ref, () => ({
    printPdf: () => {
      if (!unlocked) return;
      printBariCertificatePdf({
        userName,
        totalPoints,
        completedCount,
        totalQuests,
        rank,
        labels: certLabels,
      });
    },
  }));

  if (!unlocked) return null;

  return (
    <section id="bari-certificate-section" className="bq-cert-overlay">
      <div className="bq-cert-toolbar bq-no-print">
        <button
          type="button"
          className="bq-sfx-btn bq-sfx-btn--primary"
          onClick={() =>
            printBariCertificatePdf({
              userName,
              totalPoints,
              completedCount,
              totalQuests,
              rank,
              labels: certLabels,
            })
          }
        >
          {t('printCertificateBtn')}
        </button>
        <button type="button" className="bq-sfx-btn" onClick={onClose}>
          {t('closeBtn')}
        </button>
      </div>

      <div ref={sheetRef} className="bq-cert-sheet">
        <div className="bq-cert-border">
          <div className="bq-cert-kicker">{certLabels.kicker}</div>
          <h2 className="bq-cert-title">{certLabels.title}</h2>
          <p className="bq-cert-subtitle">{t('certificateCertifiedBy')}</p>
          <div className="bq-cert-recipient">{userName}</div>
          <p className="bq-cert-body">{certLabels.body}</p>
          <div className="bq-cert-footer">
            <div className="bq-cert-sig">{certLabels.signature}</div>
            <div className="bq-cert-seal">
              <span>BARI</span>
              <strong>VERO</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

export default BariCertificate;