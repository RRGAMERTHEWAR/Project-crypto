// ============================================================
// DemocracyCraft Crypto — Internationalization (i18n)
// ============================================================

const I18n = (() => {
  const STORAGE_KEY = 'dcc_language';
  const DEFAULT_LANG = 'en';

  const LANGUAGES = {
    en: { name: 'English', flag: '🇺🇸' },
    es: { name: 'Español', flag: '🇪🇸' },
    hi: { name: 'हिन्दी',  flag: '🇮🇳' },
  };

  // ─── Translation dictionaries ────────────────────────────
  const translations = {
    // ========== ENGLISH ==========
    en: {
      // Nav
      'nav.home': 'Home',
      'nav.shop': 'Rig Shop',
      'nav.market': 'Market',
      'nav.dashboard': 'Dashboard',
      'nav.history': 'History',
      'nav.support': 'Support',
      'nav.admin': 'Admin',
      'nav.subscriptions': 'Plans',
      'nav.login': 'Log In',
      'nav.signup': 'Sign Up',
      'nav.logout': 'Logout',

      // Auth
      'auth.welcome_back': 'Welcome Back',
      'auth.join': 'Join DemocracyCraft Crypto',
      'auth.login_subtitle': 'Log in to your mining account',
      'auth.signup_subtitle': 'Sign up and receive 1,000 DC$ bonus!',
      'auth.username': 'Username',
      'auth.password': 'Password',
      'auth.email': 'Email (optional)',
      'auth.minecraft': 'Minecraft Username',
      'auth.login_btn': '⛏️ Log In',
      'auth.signup_btn': '🚀 Create Account',
      'auth.no_account': "Don't have an account?",
      'auth.has_account': 'Already have an account?',
      'auth.forgot_password': 'Forgot password?',
      'auth.discord_login': 'Continue with Discord',
      'auth.or_divider': 'or',
      'auth.rate_limited': 'Too many attempts. Try again in {seconds}s.',
      'auth.password_strength': 'Password must be at least 8 characters with uppercase, number, and special character.',
      'auth.reset_title': 'Reset Password',
      'auth.reset_username': 'Enter your username',
      'auth.reset_new_password': 'New password',
      'auth.reset_confirm': 'Reset Password',
      'auth.reset_success': 'Password has been reset. You can now log in.',
      'auth.banned': 'This account has been banned.',

      // Hero
      'hero.badge': '⛏️ DemocracyCraft Server',
      'hero.title_1': 'Mine Crypto.',
      'hero.title_2': 'Build Empires.',
      'hero.subtitle': 'Purchase virtual mining rigs, mine DemocracyCraft Coin (DCC), and grow your fortune in the DemocracyCraft Minecraft universe.',
      'hero.cta_shop': 'Browse Mining Rigs',
      'hero.cta_dash': 'My Dashboard',

      // Stats
      'stats.players': 'Players Online',
      'stats.mined': 'Total DCC Mined',
      'stats.rigs': 'Active Rigs',
      'stats.rate': 'DCC/DC$ Rate',

      // How it works
      'how.title': 'How It Works',
      'how.subtitle': 'Three simple steps to start your mining operation',
      'how.step1_title': '1. Buy a Rig',
      'how.step1_text': 'Choose from 5 tiers of mining rigs — from the humble Stone Pickaxe to the legendary Netherite Quantum Miner.',
      'how.step2_title': '2. Mine DCC',
      'how.step2_text': 'Your rigs mine DemocracyCraft Coin (DCC) automatically — even while you\'re offline! Watch blocks get discovered in real-time.',
      'how.step3_title': '3. Earn Rewards',
      'how.step3_text': 'Exchange your mined DCC for DC$ at the live market rate. Reinvest in better rigs or cash out your virtual fortune!',

      // Rig preview
      'rigs.title': 'Mining Rig Lineup',
      'rigs.subtitle': 'Power up your mining operation with our cutting-edge rigs',
      'rigs.view_all': 'View All Rigs →',

      // Server info
      'server.title': 'Join DemocracyCraft',
      'server.text': 'DemocracyCraft is a Minecraft political & economy server where players build cities, run businesses, pass laws, and now — mine crypto! Join our thriving community and start your journey.',
      'server.ip_label': 'Server IP:',
      'server.copy_hint': 'Click to copy',
      'server.copied': 'Server IP copied!',

      // Partners
      'partners.title': 'Partners',
      'partners.subtitle': 'Community servers, projects, and networks connected with DemocracyCraft Crypto',

      // Newsletter
      'newsletter.title': 'Stay in the Loop',
      'newsletter.subtitle': 'Get mining tips, event alerts, and exclusive offers delivered to your inbox.',
      'newsletter.placeholder': 'your@email.com',
      'newsletter.btn': 'Subscribe',
      'newsletter.success': 'Thanks for subscribing! 🎉',
      'newsletter.already': 'This email is already subscribed.',
      'newsletter.invalid': 'Please enter a valid email address.',

      // Countdown
      'countdown.days': 'd',
      'countdown.hours': 'h',
      'countdown.minutes': 'm',
      'countdown.seconds': 's',
      'countdown.expired': 'Event has started!',

      // Footer
      'footer.brand': '⛏️ DemocracyCraft Crypto',
      'footer.tagline': 'Virtual Mining Platform',

      // Subscriptions
      'subs.title': 'Mining Plans',
      'subs.subtitle': 'Upgrade your mining operation with premium benefits',
      'subs.free': 'Free',
      'subs.pro': 'Pro',
      'subs.enterprise': 'Enterprise',
      'subs.current': 'Current Plan',
      'subs.upgrade': 'Upgrade',
      'subs.downgrade': 'Downgrade',
      'subs.cancel': 'Cancel Plan',
      'subs.monthly': '/month',

      // Admin
      'admin.title': 'Admin Panel',
      'admin.subtitle': 'Manage users, rigs, and server settings',
      'admin.logout': 'Logout Admin',
      'admin.users': 'User Management',
      'admin.market_rate': 'Market Rate',
      'admin.rig_catalog': 'Rig Catalog',
      'admin.crypto_market': 'Crypto Market',
      'admin.tickets': 'Support Tickets',
      'admin.partners': 'Partners',
      'admin.site_config': 'Site Content',
      'admin.danger': 'Danger Zone',
      'admin.newsletter': 'Newsletter Subscribers',
      'admin.mining_overview': 'Mining Overview',
      'admin.no_access': 'You need admin or super-admin role to access this panel.',
      'admin.ban': 'Ban',
      'admin.unban': 'Unban',
      'admin.change_role': 'Change Role',

      // Common
      'common.save': 'Save Changes',
      'common.cancel': 'Cancel',
      'common.confirm': 'Confirm',
      'common.delete': 'Delete',
      'common.loading': 'Loading...',
      'common.login_required': 'Login Required',
      'common.login_required_text': 'You need to be logged in to view this page.',
    },

    // ========== SPANISH ==========
    es: {
      'nav.home': 'Inicio',
      'nav.shop': 'Tienda',
      'nav.market': 'Mercado',
      'nav.dashboard': 'Panel',
      'nav.history': 'Historial',
      'nav.support': 'Soporte',
      'nav.admin': 'Admin',
      'nav.subscriptions': 'Planes',
      'nav.login': 'Iniciar Sesión',
      'nav.signup': 'Registrarse',
      'nav.logout': 'Cerrar Sesión',

      'auth.welcome_back': 'Bienvenido de Nuevo',
      'auth.join': 'Únete a DemocracyCraft Crypto',
      'auth.login_subtitle': 'Inicia sesión en tu cuenta de minería',
      'auth.signup_subtitle': '¡Regístrate y recibe 1,000 DC$ de bonificación!',
      'auth.username': 'Usuario',
      'auth.password': 'Contraseña',
      'auth.email': 'Email (opcional)',
      'auth.minecraft': 'Usuario de Minecraft',
      'auth.login_btn': '⛏️ Iniciar Sesión',
      'auth.signup_btn': '🚀 Crear Cuenta',
      'auth.no_account': '¿No tienes cuenta?',
      'auth.has_account': '¿Ya tienes cuenta?',
      'auth.forgot_password': '¿Olvidaste tu contraseña?',
      'auth.discord_login': 'Continuar con Discord',
      'auth.or_divider': 'o',
      'auth.rate_limited': 'Demasiados intentos. Intenta en {seconds}s.',
      'auth.password_strength': 'La contraseña debe tener al menos 8 caracteres con mayúsculas, números y caracteres especiales.',
      'auth.reset_title': 'Restablecer Contraseña',
      'auth.reset_username': 'Ingresa tu usuario',
      'auth.reset_new_password': 'Nueva contraseña',
      'auth.reset_confirm': 'Restablecer',
      'auth.reset_success': 'Contraseña restablecida. Ya puedes iniciar sesión.',
      'auth.banned': 'Esta cuenta ha sido baneada.',

      'hero.badge': '⛏️ Servidor DemocracyCraft',
      'hero.title_1': 'Mina Cripto.',
      'hero.title_2': 'Construye Imperios.',
      'hero.subtitle': 'Compra rigs de minería virtuales, mina DemocracyCraft Coin (DCC) y haz crecer tu fortuna en el universo Minecraft de DemocracyCraft.',
      'hero.cta_shop': 'Ver Rigs de Minería',
      'hero.cta_dash': 'Mi Panel',

      'stats.players': 'Jugadores en Línea',
      'stats.mined': 'Total DCC Minado',
      'stats.rigs': 'Rigs Activos',
      'stats.rate': 'Tasa DCC/DC$',

      'how.title': 'Cómo Funciona',
      'how.subtitle': 'Tres simples pasos para comenzar tu operación minera',
      'how.step1_title': '1. Compra un Rig',
      'how.step1_text': 'Elige entre 5 niveles de rigs — desde el humilde Pico de Piedra hasta el legendario Minero Cuántico de Netherite.',
      'how.step2_title': '2. Mina DCC',
      'how.step2_text': '¡Tus rigs minan DemocracyCraft Coin (DCC) automáticamente — incluso sin conexión! Observa los bloques descubiertos en tiempo real.',
      'how.step3_title': '3. Gana Recompensas',
      'how.step3_text': 'Intercambia tu DCC minado por DC$ al tipo de cambio actual. ¡Reinvierte en mejores rigs o retira tu fortuna virtual!',

      'rigs.title': 'Línea de Rigs de Minería',
      'rigs.subtitle': 'Potencia tu operación minera con nuestros rigs de última generación',
      'rigs.view_all': 'Ver Todos los Rigs →',

      'server.title': 'Únete a DemocracyCraft',
      'server.text': 'DemocracyCraft es un servidor Minecraft de política y economía donde los jugadores construyen ciudades, dirigen negocios, aprueban leyes y ahora — ¡minan cripto! Únete a nuestra comunidad.',
      'server.ip_label': 'IP del Servidor:',
      'server.copy_hint': 'Clic para copiar',
      'server.copied': '¡IP del servidor copiada!',

      'partners.title': 'Socios',
      'partners.subtitle': 'Servidores, proyectos y redes conectados con DemocracyCraft Crypto',

      'newsletter.title': 'Mantente Informado',
      'newsletter.subtitle': 'Recibe consejos de minería, alertas de eventos y ofertas exclusivas.',
      'newsletter.placeholder': 'tu@email.com',
      'newsletter.btn': 'Suscribirse',
      'newsletter.success': '¡Gracias por suscribirte! 🎉',
      'newsletter.already': 'Este email ya está suscrito.',
      'newsletter.invalid': 'Ingresa un email válido.',

      'countdown.days': 'd',
      'countdown.hours': 'h',
      'countdown.minutes': 'm',
      'countdown.seconds': 's',
      'countdown.expired': '¡El evento ha comenzado!',

      'footer.brand': '⛏️ DemocracyCraft Crypto',
      'footer.tagline': 'Plataforma de Minería Virtual',

      'subs.title': 'Planes de Minería',
      'subs.subtitle': 'Mejora tu operación minera con beneficios premium',
      'subs.free': 'Gratis',
      'subs.pro': 'Pro',
      'subs.enterprise': 'Empresa',
      'subs.current': 'Plan Actual',
      'subs.upgrade': 'Mejorar',
      'subs.downgrade': 'Reducir',
      'subs.cancel': 'Cancelar Plan',
      'subs.monthly': '/mes',

      'admin.title': 'Panel de Admin',
      'admin.subtitle': 'Gestiona usuarios, rigs y configuración del servidor',
      'admin.no_access': 'Necesitas rol de admin o super-admin para acceder.',

      'common.save': 'Guardar Cambios',
      'common.cancel': 'Cancelar',
      'common.confirm': 'Confirmar',
      'common.delete': 'Eliminar',
      'common.loading': 'Cargando...',
      'common.login_required': 'Inicio de Sesión Requerido',
      'common.login_required_text': 'Necesitas iniciar sesión para ver esta página.',
    },

    // ========== HINDI ==========
    hi: {
      'nav.home': 'होम',
      'nav.shop': 'रिग शॉप',
      'nav.market': 'बाज़ार',
      'nav.dashboard': 'डैशबोर्ड',
      'nav.history': 'इतिहास',
      'nav.support': 'सहायता',
      'nav.admin': 'एडमिन',
      'nav.subscriptions': 'प्लान',
      'nav.login': 'लॉग इन',
      'nav.signup': 'साइन अप',
      'nav.logout': 'लॉग आउट',

      'auth.welcome_back': 'वापस स्वागत है',
      'auth.join': 'DemocracyCraft Crypto से जुड़ें',
      'auth.login_subtitle': 'अपने माइनिंग अकाउंट में लॉग इन करें',
      'auth.signup_subtitle': 'साइन अप करें और 1,000 DC$ बोनस पाएं!',
      'auth.username': 'यूज़रनेम',
      'auth.password': 'पासवर्ड',
      'auth.email': 'ईमेल (वैकल्पिक)',
      'auth.minecraft': 'Minecraft यूज़रनेम',
      'auth.login_btn': '⛏️ लॉग इन',
      'auth.signup_btn': '🚀 अकाउंट बनाएं',
      'auth.no_account': 'अकाउंट नहीं है?',
      'auth.has_account': 'पहले से अकाउंट है?',
      'auth.forgot_password': 'पासवर्ड भूल गए?',
      'auth.discord_login': 'Discord से जारी रखें',
      'auth.or_divider': 'या',
      'auth.rate_limited': 'बहुत अधिक प्रयास। {seconds}s में पुनः प्रयास करें।',
      'auth.password_strength': 'पासवर्ड कम से कम 8 अक्षर का होना चाहिए जिसमें अपरकेस, नंबर और विशेष अक्षर हो।',
      'auth.reset_title': 'पासवर्ड रीसेट करें',
      'auth.reset_username': 'अपना यूज़रनेम दर्ज करें',
      'auth.reset_new_password': 'नया पासवर्ड',
      'auth.reset_confirm': 'रीसेट करें',
      'auth.reset_success': 'पासवर्ड रीसेट हो गया। अब आप लॉग इन कर सकते हैं।',
      'auth.banned': 'इस अकाउंट को बैन कर दिया गया है।',

      'hero.badge': '⛏️ DemocracyCraft सर्वर',
      'hero.title_1': 'क्रिप्टो माइन करें।',
      'hero.title_2': 'साम्राज्य बनाएं।',
      'hero.subtitle': 'वर्चुअल माइनिंग रिग खरीदें, DemocracyCraft Coin (DCC) माइन करें, और DemocracyCraft Minecraft ब्रह्मांड में अपनी संपत्ति बढ़ाएं।',
      'hero.cta_shop': 'माइनिंग रिग देखें',
      'hero.cta_dash': 'मेरा डैशबोर्ड',

      'stats.players': 'ऑनलाइन खिलाड़ी',
      'stats.mined': 'कुल DCC माइन किया',
      'stats.rigs': 'सक्रिय रिग',
      'stats.rate': 'DCC/DC$ दर',

      'how.title': 'कैसे काम करता है',
      'how.subtitle': 'अपना माइनिंग ऑपरेशन शुरू करने के तीन आसान कदम',
      'how.step1_title': '1. रिग खरीदें',
      'how.step1_text': '5 स्तरों के माइनिंग रिग में से चुनें — साधारण Stone Pickaxe से लेकर महान Netherite Quantum Miner तक।',
      'how.step2_title': '2. DCC माइन करें',
      'how.step2_text': 'आपके रिग स्वचालित रूप से DCC माइन करते हैं — ऑफ़लाइन होने पर भी! रियल-टाइम में ब्लॉक खोज देखें।',
      'how.step3_title': '3. रिवॉर्ड कमाएं',
      'how.step3_text': 'अपने माइन किए DCC को लाइव मार्केट रेट पर DC$ में बदलें। बेहतर रिग में निवेश करें या अपनी वर्चुअल संपत्ति निकालें!',

      'rigs.title': 'माइनिंग रिग लाइनअप',
      'rigs.subtitle': 'अत्याधुनिक रिग के साथ अपने माइनिंग ऑपरेशन को शक्ति दें',
      'rigs.view_all': 'सभी रिग देखें →',

      'server.title': 'DemocracyCraft से जुड़ें',
      'server.text': 'DemocracyCraft एक Minecraft राजनीतिक और अर्थव्यवस्था सर्वर है जहां खिलाड़ी शहर बनाते हैं, व्यापार चलाते हैं, कानून पारित करते हैं, और अब — क्रिप्टो माइन करते हैं!',
      'server.ip_label': 'सर्वर IP:',
      'server.copy_hint': 'कॉपी करने के लिए क्लिक करें',
      'server.copied': 'सर्वर IP कॉपी हो गया!',

      'partners.title': 'साझेदार',
      'partners.subtitle': 'DemocracyCraft Crypto से जुड़े समुदाय सर्वर, प्रोजेक्ट और नेटवर्क',

      'newsletter.title': 'अपडेट रहें',
      'newsletter.subtitle': 'माइनिंग टिप्स, इवेंट अलर्ट और विशेष ऑफर अपने इनबॉक्स में पाएं।',
      'newsletter.placeholder': 'aapka@email.com',
      'newsletter.btn': 'सब्सक्राइब',
      'newsletter.success': 'सब्सक्राइब करने के लिए धन्यवाद! 🎉',
      'newsletter.already': 'यह ईमेल पहले से सब्सक्राइब है।',
      'newsletter.invalid': 'कृपया एक वैध ईमेल पता दर्ज करें।',

      'countdown.days': 'दि',
      'countdown.hours': 'घं',
      'countdown.minutes': 'मि',
      'countdown.seconds': 'से',
      'countdown.expired': 'इवेंट शुरू हो गया है!',

      'footer.brand': '⛏️ DemocracyCraft Crypto',
      'footer.tagline': 'वर्चुअल माइनिंग प्लेटफ़ॉर्म',

      'subs.title': 'माइनिंग प्लान',
      'subs.subtitle': 'प्रीमियम लाभों के साथ अपने माइनिंग ऑपरेशन को अपग्रेड करें',
      'subs.free': 'मुफ़्त',
      'subs.pro': 'प्रो',
      'subs.enterprise': 'एंटरप्राइज़',
      'subs.current': 'वर्तमान प्लान',
      'subs.upgrade': 'अपग्रेड',
      'subs.downgrade': 'डाउनग्रेड',
      'subs.cancel': 'प्लान रद्द करें',
      'subs.monthly': '/माह',

      'admin.title': 'एडमिन पैनल',
      'admin.subtitle': 'यूज़र, रिग और सर्वर सेटिंग्स प्रबंधित करें',
      'admin.no_access': 'इस पैनल तक पहुंचने के लिए एडमिन या सुपर-एडमिन रोल चाहिए।',

      'common.save': 'बदलाव सहेजें',
      'common.cancel': 'रद्द करें',
      'common.confirm': 'पुष्टि करें',
      'common.delete': 'हटाएं',
      'common.loading': 'लोड हो रहा है...',
      'common.login_required': 'लॉग इन आवश्यक',
      'common.login_required_text': 'इस पेज को देखने के लिए आपको लॉग इन करना होगा।',
    },
  };

  // ─── API ─────────────────────────────────────────────────
  function get() {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
  }

  function set(lang) {
    if (!translations[lang]) lang = DEFAULT_LANG;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.setAttribute('lang', lang);
  }

  /** Translate a key, with optional interpolation: t('auth.rate_limited', { seconds: 30 }) */
  function t(key, params) {
    const lang = get();
    let str = (translations[lang] && translations[lang][key])
           || (translations[DEFAULT_LANG] && translations[DEFAULT_LANG][key])
           || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, v);
      });
    }
    return str;
  }

  function getLanguages() {
    return LANGUAGES;
  }

  function renderSwitcher() {
    const current = get();
    const currentLang = LANGUAGES[current] || LANGUAGES[DEFAULT_LANG];
    return `
      <div class="lang-switcher">
        <button class="lang-switcher__btn" onclick="document.getElementById('lang-dropdown').classList.toggle('lang-dropdown--open')">
          <span>${currentLang.flag}</span>
          <span class="lang-switcher__label">${currentLang.name}</span>
          <span class="nav__chevron">▾</span>
        </button>
        <div class="lang-dropdown" id="lang-dropdown">
          ${Object.entries(LANGUAGES).map(([code, info]) => `
            <button class="lang-dropdown__item ${code === current ? 'lang-dropdown__item--active' : ''}"
                    onclick="I18n.set('${code}'); App.refreshPage(); App.updateNav();">
              <span>${info.flag}</span> ${info.name}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function init() {
    document.documentElement.setAttribute('lang', get());
  }

  return { get, set, t, getLanguages, renderSwitcher, init };
})();
