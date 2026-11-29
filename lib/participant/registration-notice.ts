export const registrationWarning = 'Нельзя использовать пароль от доменной учётной записи (корпоративный пароль).';
export const passwordlessExplanation = 'На этом сайте пароль не требуется. Для входа используйте только одноразовый код из письма на Вашу корпоративную почту.';

const escapeHTML = (value: string) => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]!));

/** Keep the notice in both mail alternatives. Inline styles survive mail clients. */
export function participantMailBody(message: string) {
  const warning = escapeHTML(registrationWarning);
  return {
    text: message + '\n\nВАЖНО: ' + registrationWarning + '\n' + passwordlessExplanation,
    html: `<!doctype html><html lang="ru"><body style="margin:0;padding:24px;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#073c49;background:#ffffff">
<div style="max-width:560px;margin:0 auto">
<p style="margin:0 0 20px">${escapeHTML(message).replace(/\n/g, '<br>')}</p>
<div style="padding:16px;border:1px solid #f0b8b2;background:#fff4f3;border-radius:12px">
<p style="margin:0 0 8px;color:#b42318;font-weight:700"><strong style="color:#b42318;font-weight:700">${warning}</strong></p>
<p style="margin:0">${escapeHTML(passwordlessExplanation)}</p>
</div></div></body></html>`
  };
}
