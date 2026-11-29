import translate from 'translate';

type TranslateEngine = 'libre' | 'google' | 'deepl' | 'yandex';

const SUPPORTED_ENGINES = new Set<TranslateEngine>([
  'libre',
  'google',
  'deepl',
  'yandex',
]);

const translateClient = translate as typeof translate & { url?: string };

const requestedEngine = (process.env.TRANSLATE_ENGINE || 'libre').toLowerCase();
const ENGINE: TranslateEngine = SUPPORTED_ENGINES.has(
  requestedEngine as TranslateEngine
)
  ? (requestedEngine as TranslateEngine)
  : 'libre';

const API_KEY = process.env.TRANSLATE_API_KEY || undefined;
const PRIMARY_URL = withTrailingSlash(
  process.env.TRANSLATE_API_URL || 'https://translate.argosopentech.com/'
);
const FALLBACK_URLS = ['https://libretranslate.de/'];

const LIBRE_URLS = ENGINE === 'libre'
  ? Array.from(new Set([PRIMARY_URL, ...FALLBACK_URLS.map(withTrailingSlash)]))
  : [];

if (API_KEY) {
  translate.key = API_KEY;
}
translate.engine = ENGINE;

interface TranslateParams {
  source: string;
  target: string;
  text: string;
}

const LIBRE_CACHE = new Map<string, string>();

function withTrailingSlash(url: string): string {
  if (!url) return url;
  return url.endsWith('/') ? url : `${url}/`;
}

async function runTranslation(
  text: string,
  source: string,
  target: string,
  url?: string
): Promise<string> {
  if (ENGINE === 'libre') {
    translateClient.url = url ? withTrailingSlash(url) : PRIMARY_URL;
  }

  const cacheKey = `${translateClient.url ?? ''}|${source}|${target}|${text}`;
  if (ENGINE === 'libre' && LIBRE_CACHE.has(cacheKey)) {
    return LIBRE_CACHE.get(cacheKey) as string;
  }

  const result = await translate(text, { from: source, to: target });
  if (ENGINE === 'libre') {
    LIBRE_CACHE.set(cacheKey, result || '');
  }
  return result || '';
}

export async function translateText({
  text,
  source,
  target,
}: TranslateParams): Promise<string> {
  const trimmed = text?.trim();
  if (!trimmed) {
    return '';
  }

  const urlsToTry = LIBRE_URLS.length > 0 ? LIBRE_URLS : [undefined];
  let lastError: unknown;

  for (const url of urlsToTry) {
    try {
      const translated = await runTranslation(trimmed, source, target, url);
      if (translated) {
        return translated;
      }
    } catch (error) {
      lastError = error;
      console.error(
        `[translate] translation attempt failed (${url ?? ENGINE})`,
        error
      );
    }
  }

  if (lastError) {
    console.error('[translate] all translation attempts failed', lastError);
  }

  return '';
}

interface TranslateCourseParams {
  description: null | string;
  sourceLocale: string;
  targetLocales: string[];
  title: string;
}

export async function translateCourseContent({
  sourceLocale,
  targetLocales,
  title,
  description,
}: TranslateCourseParams): Promise<
  Array<{ description: null | string; locale: string; title: string }>
> {
  const uniqueTargets = Array.from(
    new Set(
      targetLocales
        .map((locale) => locale?.toLowerCase())
        .filter(
          (locale): locale is string =>
            Boolean(locale) && locale !== sourceLocale.toLowerCase()
        )
    )
  );

  if (uniqueTargets.length === 0) {
    return [];
  }

  const results = await Promise.all(
    uniqueTargets.map(async (locale) => {
      try {
        const [translatedTitle, translatedDescription] = await Promise.all([
          translateText({ text: title, source: sourceLocale, target: locale }),
          description
            ? translateText({
                text: description,
                source: sourceLocale,
                target: locale,
              })
            : Promise.resolve(''),
        ]);

        if (!translatedTitle) {
          return null;
        }

        return {
          locale,
          title: translatedTitle,
          description: translatedDescription ? translatedDescription : null,
        };
      } catch (error) {
        console.error(
          `[translate] failed to translate course content to ${locale}`,
          error
        );
        return null;
      }
    })
  );

  return results.filter((entry): entry is NonNullable<typeof entry> =>
    Boolean(entry)
  );
}
