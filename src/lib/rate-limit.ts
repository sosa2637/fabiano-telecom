// Rate Limiter pour la protection contre les attaques par force brute (ex: login admin)

interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
  lockedUntil: number | null;
}

const memoryStore = new Map<string, AttemptRecord>();

// Nettoyage périodique pour éviter les fuites de mémoire
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    memoryStore.forEach((record, key) => {
      if (record.lockedUntil && record.lockedUntil < now) {
        memoryStore.delete(key);
      } else if (now - record.firstAttemptAt > 60 * 60 * 1000) {
        memoryStore.delete(key);
      }
    });
  }, 10 * 60 * 1000); // toutes les 10 minutes
}

export interface RateLimitResult {
  isBlocked: boolean;
  remainingAttempts: number;
  retryAfterSeconds: number;
  message?: string;
}

/**
 * Vérifie si un identifiant (ex: IP ou email) est actuellement bloqué.
 * @param key Clé unique (ex: "login:192.168.1.1" ou "login:admin@email.com")
 * @param maxAttempts Nombre maximal de tentatives avant verrouillage (défaut : 5)
 * @param lockDurationMs Durée de verrouillage en millisecondes (défaut : 15 minutes)
 * @param windowMs Fenêtre de temps pour comptabiliser les échecs (défaut : 15 minutes)
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  lockDurationMs: number = 15 * 60 * 1000,
  windowMs: number = 15 * 60 * 1000
): RateLimitResult {
  const now = Date.now();
  const record = memoryStore.get(key);

  if (!record) {
    return {
      isBlocked: false,
      remainingAttempts: maxAttempts,
      retryAfterSeconds: 0,
    };
  }

  // Vérifier si le compte/IP est actuellement verrouillé
  if (record.lockedUntil && record.lockedUntil > now) {
    const retryAfterSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return {
      isBlocked: true,
      remainingAttempts: 0,
      retryAfterSeconds,
      message: `Trop de tentatives de connexion échouées. Accès temporairement verrouillé pendant encore ${Math.ceil(retryAfterSeconds / 60)} minute(s).`,
    };
  }

  // Si la fenêtre de temps est dépassée et pas de verrouillage actif, réinitialiser
  if (now - record.firstAttemptAt > windowMs) {
    memoryStore.delete(key);
    return {
      isBlocked: false,
      remainingAttempts: maxAttempts,
      retryAfterSeconds: 0,
    };
  }

  // Calcul du nombre de tentatives restantes
  const remaining = Math.max(0, maxAttempts - record.count);
  const isBlocked = record.count >= maxAttempts;

  return {
    isBlocked,
    remainingAttempts: remaining,
    retryAfterSeconds: isBlocked ? Math.ceil(lockDurationMs / 1000) : 0,
    message: isBlocked
      ? `Trop de tentatives infructueuses. Accès verrouillé pendant ${Math.ceil(lockDurationMs / 60000)} minutes.`
      : undefined,
  };
}

/**
 * Enregistre une tentative échouée. Si le seuil est dépassé, applique le verrouillage.
 */
export function recordFailedAttempt(
  key: string,
  maxAttempts: number = 5,
  lockDurationMs: number = 15 * 60 * 1000,
  windowMs: number = 15 * 60 * 1000
): RateLimitResult {
  const now = Date.now();
  let record = memoryStore.get(key);

  if (!record || now - record.firstAttemptAt > windowMs) {
    record = {
      count: 1,
      firstAttemptAt: now,
      lockedUntil: null,
    };
  } else {
    record.count += 1;
  }

  if (record.count >= maxAttempts) {
    record.lockedUntil = now + lockDurationMs;
  }

  memoryStore.set(key, record);

  const retryAfterSeconds = record.lockedUntil ? Math.ceil((record.lockedUntil - now) / 1000) : 0;
  const isBlocked = Boolean(record.lockedUntil && record.lockedUntil > now);

  return {
    isBlocked,
    remainingAttempts: Math.max(0, maxAttempts - record.count),
    retryAfterSeconds,
    message: isBlocked
      ? `Compte verrouillé suite à ${record.count} tentatives infructueuses. Veuillez patienter ${Math.ceil(retryAfterSeconds / 60)} minutes avant de réessayer.`
      : undefined,
  };
}

/**
 * Réinitialise le compteur après une connexion réussie.
 */
export function resetRateLimit(key: string): void {
  memoryStore.delete(key);
}

/**
 * Récupère l'adresse IP du client depuis les en-têtes HTTP de la requête.
 */
export function getClientIp(req: Request): string {
  const xForwardedFor = req.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    return xForwardedFor.split(",")[0].trim();
  }
  const xRealIp = req.headers.get("x-real-ip");
  if (xRealIp) return xRealIp.trim();
  const cfConnectingIp = req.headers.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();
  return "127.0.0.1";
}
