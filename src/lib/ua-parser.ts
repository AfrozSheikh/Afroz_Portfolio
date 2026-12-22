export interface ParsedUserAgent {
  deviceType: 'Desktop' | 'Mobile' | 'Tablet' | 'Bot' | 'Unknown';
  browser: string;
  os: string;
  isBot: boolean;
}

const BOT_REGEX =
  /bot|crawl|spider|slurp|facebookexternalhit|bingpreview|embedly|quora|pinterest|slackbot|whatsapp|telegrambot|discordbot|headlesschrome|lighthouse|pingdom|uptimerobot|curl\/|wget\/|python-requests/i;

export function parseUserAgent(uaRaw: string): ParsedUserAgent {
  const ua = uaRaw || '';
  if (!ua) {
    return { deviceType: 'Unknown', browser: 'Unknown', os: 'Unknown', isBot: false };
  }

  const isBot = BOT_REGEX.test(ua);

  // Device type detection
  let deviceType: ParsedUserAgent['deviceType'] = 'Desktop';
  if (isBot) {
    deviceType = 'Bot';
  } else if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    deviceType = 'Tablet';
  } else if (
    /mobile|iphone|ipod|blackberry|iemobile|opera mini|webos|android.*mobile/i.test(ua)
  ) {
    deviceType = 'Mobile';
  }

  // Browser detection (order matters — Edge/Opera/Brave include Chrome token)
  let browser = 'Unknown';
  const matchVersion = (re: RegExp) => ua.match(re)?.[1]?.split('.')[0] || '';
  if (/EdgA?\/(\d+)/i.test(ua)) {
    browser = `Edge ${matchVersion(/EdgA?\/(\d+)/i)}`.trim();
  } else if (/OPR\/(\d+)/i.test(ua) || /Opera\/(\d+)/i.test(ua)) {
    browser = `Opera ${matchVersion(/(?:OPR|Opera)\/(\d+)/i)}`.trim();
  } else if (/SamsungBrowser\/(\d+)/i.test(ua)) {
    browser = `Samsung ${matchVersion(/SamsungBrowser\/(\d+)/i)}`.trim();
  } else if (/Firefox\/(\d+)/i.test(ua) || /FxiOS\/(\d+)/i.test(ua)) {
    browser = `Firefox ${matchVersion(/(?:Firefox|FxiOS)\/(\d+)/i)}`.trim();
  } else if (/CriOS\/(\d+)/i.test(ua)) {
    browser = `Chrome ${matchVersion(/CriOS\/(\d+)/i)}`.trim();
  } else if (/Chrome\/(\d+)/i.test(ua) && !/Chromium/i.test(ua)) {
    browser = `Chrome ${matchVersion(/Chrome\/(\d+)/i)}`.trim();
  } else if (/Version\/(\d+).*Safari/i.test(ua)) {
    browser = `Safari ${matchVersion(/Version\/(\d+)/i)}`.trim();
  } else if (/Safari/i.test(ua)) {
    browser = 'Safari';
  } else if (isBot) {
    browser = 'Crawler';
  }

  // OS detection
  let os = 'Unknown';
  if (/Windows NT 10\.0/i.test(ua)) {
    os = 'Windows 10/11';
  } else if (/Windows NT 6\.3/i.test(ua)) {
    os = 'Windows 8.1';
  } else if (/Windows NT 6\.1/i.test(ua)) {
    os = 'Windows 7';
  } else if (/Windows/i.test(ua)) {
    os = 'Windows';
  } else if (/Android\s?([\d.]+)?/i.test(ua)) {
    const ver = ua.match(/Android\s?(\d+)/i)?.[1];
    os = ver ? `Android ${ver}` : 'Android';
  } else if (/iPhone OS (\d+)/i.test(ua) || /CPU OS (\d+)/i.test(ua)) {
    const ver = ua.match(/(?:iPhone OS|CPU OS) (\d+)/i)?.[1];
    os = ver ? `iOS ${ver}` : 'iOS';
  } else if (/Mac OS X/i.test(ua)) {
    os = 'macOS';
  } else if (/CrOS/i.test(ua)) {
    os = 'ChromeOS';
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
  }

  return { deviceType, browser, os, isBot };
}
