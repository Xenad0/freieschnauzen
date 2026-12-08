<?php

// Kontaktformular. Diese Datei prüft nur die PHP-Version, damit auch auf einer
// zu alten Version eine saubere Antwort kommt; die Verarbeitung liegt in _private/.
if (PHP_VERSION_ID < 80100) {
    error_log('kontakt.php braucht PHP 8.1 oder neuer, aktiv ist PHP ' . PHP_VERSION);
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"ok":false,"error":"server"}';
    exit;
}

require __DIR__ . '/_private/kontakt-handler.php';
