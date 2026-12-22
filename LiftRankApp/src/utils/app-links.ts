import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

/** Canal oficial de suporte exibido no drawer e na tela Sobre. */
export const SUPPORT_EMAIL = 'contato.liftrank@gmail.com';

/** Política de Privacidade publicada pelo GitHub Pages (pasta `docs/` na main). */
export const PRIVACY_URL = 'https://marcooschina.github.io/LiftRank/privacidade.html';

/** Termos de Uso publicados pelo GitHub Pages (pasta `docs/` na main). */
export const TERMS_URL = 'https://marcooschina.github.io/LiftRank/termos.html';

/** Versão exibida na tela Sobre; vem do `app.json`. */
export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

export function openPrivacyPolicy() {
  return WebBrowser.openBrowserAsync(PRIVACY_URL);
}

export function openTermsOfUse() {
  return WebBrowser.openBrowserAsync(TERMS_URL);
}

/**
 * Abre o app de e-mail do usuário com assunto e versão já preenchidos.
 * Nada é enviado automaticamente: o usuário revisa e envia.
 */
export function openFeedback() {
  const subject = encodeURIComponent(`Feedback LiftRank ${APP_VERSION}`);
  const body = encodeURIComponent(`\n\n---\nApp: LiftRank ${APP_VERSION}\n`);
  return Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`);
}

/** Abre o app de e-mail com assunto de suporte (ex.: acesso à conta). */
export function openSupport() {
  const subject = encodeURIComponent(`Suporte LiftRank ${APP_VERSION} - acesso à conta`);
  const body = encodeURIComponent(`\n\n---\nApp: LiftRank ${APP_VERSION}\n`);
  return Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`);
}
