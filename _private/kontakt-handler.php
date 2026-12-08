<?php

declare(strict_types=1);

use AltchaOrg\Altcha\Algorithm\Pbkdf2;
use AltchaOrg\Altcha\Altcha;
use AltchaOrg\Altcha\CreateChallengeOptions;
use AltchaOrg\Altcha\VerifySolutionOptions;

const CONTACT_TO = 'mona@freie-schnauzen.ch';
const CONTACT_FROM = 'mona@freie-schnauzen.ch';

// Spam-Schutz
const CHALLENGE_TTL = 1200;       // Sekunden, die eine gelöste Aufgabe gültig bleibt
const MIN_SECONDS = 2;            // Mindestzeit zwischen Abruf der Aufgabe und Absenden
const RATE_WINDOW = 3600;         // Zeitfenster der Begrenzung in Sekunden
const MAX_PER_WINDOW_PER_IP = 5;
const MAX_PER_WINDOW_TOTAL = 30;

// Rechenaufwand im Browser: POW_COST Runden pro Versuch, Lösung liegt bei einem Zähler im Bereich MIN..MAX
const POW_COST = 1000;
const POW_COUNTER_MIN = 1500;
const POW_COUNTER_MAX = 3000;

const DATA_DIR = __DIR__ . '/data';

ini_set('display_errors', '0');
header_remove('X-Powered-By');

// ALTCHA-PHP-Bibliothek 2.4.0 (MIT). Unter lib/altcha/src liegen nur die Dateien, die dieses Formular braucht.
spl_autoload_register(static function (string $class): void {
    $prefix = 'AltchaOrg\\Altcha\\';
    if (str_starts_with($class, $prefix)) {
        $file = __DIR__ . '/lib/altcha/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
        if (is_file($file)) {
            require $file;
        }
    }
});

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method === 'GET' && isset($_GET['challenge'])) {
        sendChallenge();
    }
    if ($method === 'POST') {
        handleSubmission();
    }
    header('Allow: GET, POST');
    respond(405, ['ok' => false, 'error' => 'method']);
} catch (Throwable $error) {
    error_log('Kontaktformular: ' . $error->getMessage() . ' (' . basename($error->getFile()) . ':' . $error->getLine() . ')');
    respond(500, ['ok' => false, 'error' => 'server']);
}

/**
 * @param array<string, mixed> $body
 */
function respond(int $status, array $body): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function sendChallenge(): never
{
    cleanUp(time());
    $challenge = (new Altcha(loadSecret()))->createChallenge(new CreateChallengeOptions(
        algorithm: new Pbkdf2(),
        cost: POW_COST,
        counter: random_int(POW_COUNTER_MIN, POW_COUNTER_MAX),
        expiresAt: time() + CHALLENGE_TTL,
    ));
    respond(200, $challenge->toArray());
}

function handleSubmission(): never
{
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 65536) {
        respond(413, ['ok' => false, 'error' => 'too_large']);
    }

    // Verstecktes Feld: Menschen sehen es nicht, viele Bots füllen es aus.
    if (cleanText($_POST['website'] ?? '', false) !== '') {
        respond(400, ['ok' => false, 'error' => 'rejected']);
    }

    $name = cleanText($_POST['name'] ?? '', false);
    $mail = cleanText($_POST['mail'] ?? '', false);
    $tel = cleanText($_POST['tel'] ?? '', false);
    $topic = cleanText($_POST['topic'] ?? '', false);
    $message = cleanText($_POST['msg'] ?? '', true);

    $invalid = [];
    if ($name === null || strlen($name) < 2 || strlen($name) > 200) {
        $invalid[] = 'name';
    }
    if ($mail === null || strlen($mail) > 254 || filter_var($mail, FILTER_VALIDATE_EMAIL) === false) {
        $invalid[] = 'mail';
    }
    if ($tel === null || strlen($tel) > 40 || preg_match('/\A[0-9 +()\/.\-]*\z/', $tel) !== 1) {
        $invalid[] = 'tel';
    }
    if ($topic === null || strlen($topic) > 120) {
        $invalid[] = 'topic';
    }
    if ($message === null || strlen($message) > 20000) {
        $invalid[] = 'msg';
    }
    if ($invalid !== []) {
        respond(422, ['ok' => false, 'error' => 'validation', 'fields' => $invalid]);
    }

    $secret = loadSecret();
    $now = time();
    cleanUp($now);

    $payload = $_POST['altcha'] ?? null;
    if (!is_string($payload) || $payload === '' || strlen($payload) > 8192) {
        respond(400, ['ok' => false, 'error' => 'captcha']);
    }
    try {
        $options = new VerifySolutionOptions(payload: $payload, algorithm: new Pbkdf2());
    } catch (InvalidArgumentException|TypeError|ValueError) {
        respond(400, ['ok' => false, 'error' => 'captcha']);
    }
    $result = (new Altcha($secret))->verifySolution($options);
    if (!$result->verified) {
        respond(400, ['ok' => false, 'error' => $result->expired ? 'captcha_expired' : 'captcha']);
    }

    $challenge = $options->payload->challenge;
    $expiresAt = (int) $challenge->parameters->expiresAt;
    if ($expiresAt <= 0 || $now - ($expiresAt - CHALLENGE_TTL) < MIN_SECONDS) {
        respond(400, ['ok' => false, 'error' => 'captcha']);
    }
    // Jede gelöste Aufgabe gilt nur für eine einzige Nachricht.
    if (!markUsed((string) $challenge->signature, $expiresAt)) {
        respond(400, ['ok' => false, 'error' => 'captcha']);
    }

    $ipHash = hash_hmac('sha256', clientNetwork(), $secret);
    if (!withinRateLimit('ip-' . $ipHash, MAX_PER_WINDOW_PER_IP, $now) || !withinRateLimit('total', MAX_PER_WINDOW_TOTAL, $now)) {
        respond(429, ['ok' => false, 'error' => 'rate_limit']);
    }

    if (!sendMail($name, $mail, $tel, $topic, $message)) {
        throw new RuntimeException('mail() hat die Nachricht nicht angenommen');
    }
    respond(200, ['ok' => true]);
}

/**
 * Liefert den bereinigten Text oder null, wenn der Wert kein gültiger UTF-8-Text ist.
 */
function cleanText(mixed $value, bool $multiline): ?string
{
    if (!is_string($value) || preg_match('//u', $value) !== 1) {
        return null;
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    $value = $multiline
        ? preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $value)
        : preg_replace('/[\x00-\x1F\x7F]/', ' ', $value);

    return trim((string) $value);
}

/**
 * Adresse für die Begrenzung pro Stunde. Bei IPv6 zählt das /64-Netz, weil ein einzelner
 * Anschluss dort beliebig viele Adressen hat.
 */
function clientNetwork(): string
{
    $address = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $packed = @inet_pton($address);
    if ($packed !== false && strlen($packed) === 16) {
        return bin2hex(substr($packed, 0, 8));
    }

    return $address;
}

function dataDir(): string
{
    if (!is_dir(DATA_DIR) && !@mkdir(DATA_DIR, 0700, true) && !is_dir(DATA_DIR)) {
        throw new RuntimeException('Ordner _private/data kann nicht angelegt werden');
    }

    return DATA_DIR;
}

/**
 * Der Schlüssel zum Signieren der Aufgaben wird beim ersten Aufruf auf dem Server erzeugt
 * und liegt nur dort, nie im Repository. Er steht in einer PHP-Datei, damit er auch dann
 * nicht ausgeliefert wird, wenn die Sperre des Ordners per .htaccess einmal fehlt.
 */
function loadSecret(): string
{
    $file = dataDir() . '/secret.php';
    $isValid = static fn (mixed $key): bool => is_string($key) && preg_match('/\A[0-9a-f]{64}\z/', $key) === 1;

    $key = is_file($file) ? include $file : null;
    if ($isValid($key)) {
        return $key;
    }
    $handle = @fopen($file, 'x');
    if ($handle !== false) {
        $key = bin2hex(random_bytes(32));
        fwrite($handle, "<?php\n\nreturn '" . $key . "';\n");
        fclose($handle);
        @chmod($file, 0600);

        return $key;
    }
    // Ein gleichzeitiger Aufruf hat die Datei gerade angelegt.
    usleep(100000);
    $key = is_file($file) ? include $file : null;
    if ($isValid($key)) {
        return $key;
    }
    throw new RuntimeException('Schlüsseldatei _private/data/secret.php fehlt oder ist ungültig');
}

function markUsed(string $signature, int $expiresAt): bool
{
    $file = dataDir() . '/used-' . hash('sha256', $signature);
    $handle = @fopen($file, 'x');
    if ($handle === false) {
        if (is_file($file)) {
            return false;
        }
        throw new RuntimeException('Ordner _private/data ist nicht beschreibbar');
    }
    fwrite($handle, (string) $expiresAt);
    fclose($handle);

    return true;
}

function withinRateLimit(string $name, int $limit, int $now): bool
{
    $handle = @fopen(dataDir() . '/rl-' . $name, 'c+');
    if ($handle === false) {
        throw new RuntimeException('Ordner _private/data ist nicht beschreibbar');
    }
    try {
        flock($handle, LOCK_EX);
        $times = array_values(array_filter(
            array_map('intval', explode("\n", (string) stream_get_contents($handle))),
            static fn (int $time): bool => $time > $now - RATE_WINDOW,
        ));
        if (count($times) >= $limit) {
            return false;
        }
        $times[] = $now;
        ftruncate($handle, 0);
        rewind($handle);
        fwrite($handle, implode("\n", $times));

        return true;
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

/**
 * Löscht abgelaufene Einträge, damit gehashte IP-Adressen nicht länger als nötig liegen bleiben.
 */
function cleanUp(int $now): void
{
    foreach (['used-' => CHALLENGE_TTL, 'rl-' => RATE_WINDOW] as $prefix => $maxAge) {
        foreach (glob(dataDir() . '/' . $prefix . '*') ?: [] as $file) {
            if ((int) @filemtime($file) < $now - $maxAge) {
                @unlink($file);
            }
        }
    }
}

function sendMail(string $name, string $mail, string $tel, string $topic, string $message): bool
{
    $topic = $topic !== '' ? $topic : 'Allgemein';
    $subject = 'Anfrage kostenloses Erstgespräch – ' . $topic;
    $lines = [
        'Neue Anfrage über das Kontaktformular auf freie-schnauzen.ch',
        '',
        'Thema: ' . $topic,
        'Name: ' . $name,
        'E-Mail: ' . $mail,
    ];
    if ($tel !== '') {
        $lines[] = 'Telefon: ' . $tel;
    }
    array_push($lines, '', 'Nachricht:', $message !== '' ? $message : '(keine weitere Nachricht)', '', 'Antworten auf diese E-Mail gehen direkt an ' . $mail . '.');
    $body = chunk_split(base64_encode(str_replace("\n", "\r\n", implode("\n", $lines))));

    $encodedSubject = function_exists('mb_encode_mimeheader')
        ? mb_encode_mimeheader($subject, 'UTF-8', 'B', "\r\n")
        : '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $headers = [
        'From' => 'Freie Schnauzen Website <' . CONTACT_FROM . '>',
        'Reply-To' => $mail,
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ];

    // Manche Hoster erlauben den Absender-Parameter nicht; dann ohne ihn versuchen.
    return mail(CONTACT_TO, $encodedSubject, $body, $headers, '-f' . CONTACT_FROM)
        || mail(CONTACT_TO, $encodedSubject, $body, $headers);
}
