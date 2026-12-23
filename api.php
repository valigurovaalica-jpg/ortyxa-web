<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}

function getDefaultSettings() {
    return [
        "site_name" => "ORTYXA CLUB",
        "version" => "1.21.X – 1.21.11",
        "ip_primary" => "play.ortyxa.eu",
        "ip_secondary" => "mc.ortyxa.eu",
        "discord_url" => "https://discord.gg/Kq5s2k7yWF",
        "default_lang" => "sk",
        "auto_translate_sk_cz" => true,
        "proxy_name" => "Velocity Proxy",
        "proxy_host" => "95.103.61.179",
        "proxy_port" => 25565,
        "proxy_auto_query" => true,
        "proxy_maintenance" => false,
        "proxy_maintenance_text" => "Údržba server je momentálne nedostupny",
        "proxy_manual_status" => "Online",
        "proxy_manual_players" => 0,
        "proxy_manual_max" => 500,
        "hero_badge" => "Velocity Network • Verzia 1.21.X – 1.21.11",
        "hero_title" => "Vitajte na",
        "hero_highlight" => "Ortyxa Club",
        "hero_subtitle" => "Moderný Minecraft network postavený na Velocity proxy so servermi Auth, Lobby, CORE a SMP.",
        "store_enabled" => false,
        "store_title" => "Obchod & VIP",
        "store_subtitle" => "Podpor chod siete Ortyxa Club a získaj exkluzívne výhody na SMP a CORE.",
        "store_items" => [
            [ "id" => 1, "name" => "VIP", "price" => "5 €", "perks" => "Farebný nick, 3x /sethome, špeciálny kit na SMP" ],
            [ "id" => 2, "name" => "VIP+", "price" => "10 €", "perks" => "Všetky výhody VIP, /fly v Lobby, 6x /sethome, bonusy na CORE" ],
            [ "id" => 3, "name" => "ORTYXA+", "price" => "20 €", "perks" => "Maximálne výhody na celej sieti + exkluzívna rola na Discorde" ]
        ],
        "footer_text" => "© 2026 ORTYXA CLUB (ortyxa.eu) • Velocity Network (Auth / Lobby / CORE / SMP) • 1.21.X – 1.21.11"
    ];
}

function getDefaultServers() {
    return [
        [
            "id" => "auth",
            "name" => "Auth",
            "host" => "95.103.61.179",
            "port" => 25568,
            "auto_query" => true,
            "version" => "1.21.X – 1.21.11",
            "description" => "Zabezpečený prihlasovací a registračný uzol siete Velocity.",
            "status" => "Online",
            "players" => 0,
            "max_players" => 100
        ],
        [
            "id" => "lobby",
            "name" => "Lobby",
            "host" => "95.103.61.179",
            "port" => 25566,
            "auto_query" => true,
            "version" => "1.21.X – 1.21.11",
            "description" => "Hlavný rozcestník siete s NPC portálmi a komunitným priestorom.",
            "status" => "Online",
            "players" => 0,
            "max_players" => 200
        ],
        [
            "id" => "core",
            "name" => "CORE",
            "host" => "95.103.61.179",
            "port" => 25567,
            "auto_query" => true,
            "version" => "1.21.X – 1.21.11",
            "description" => "Hlavný CORE server siete Ortyxa Club s custom systémami.",
            "status" => "Online",
            "players" => 0,
            "max_players" => 150
        ],
        [
            "id" => "smp",
            "name" => "SMP",
            "host" => "95.103.61.179",
            "port" => 25569,
            "auto_query" => true,
            "version" => "1.21.X – 1.21.11",
            "description" => "Survival Multiplayer s ekonomikou, claimami a eventami.",
            "status" => "Online",
            "players" => 0,
            "max_players" => 150
        ]
    ];
}

function readJson($file, $default = []) {
    global $dataDir;
    $path = $dataDir . '/' . $file;
    if (!file_exists($path)) {
        @file_put_contents($path, json_encode($default, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
        return $default;
    }
    $raw = @file_get_contents($path);
    if ($raw === false || trim($raw) === '') {
        return $default;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $default;
}

function writeJson($file, $data) {
    global $dataDir;
    $path = $dataDir . '/' . $file;
    @file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

function ensureAdminHash(&$users) {
    $changed = false;
    foreach ($users as &$u) {
        $plain = $u['password_plain_init'] ?? '';
        if ($plain !== '' && empty($u['password_hash'])) {
            $u['password_hash'] = password_hash($plain, PASSWORD_DEFAULT);
            unset($u['password_plain_init']);
            $changed = true;
        }
    }
    if ($changed) {
        writeJson('users.json', $users);
    }
}

function verifyUserPassword($u, $password) {
    if (!empty($u['password_hash']) && password_verify($password, $u['password_hash'])) {
        return true;
    }
    if (!empty($u['password_plain_init']) && hash_equals((string)$u['password_plain_init'], (string)$password)) {
        return true;
    }
    return false;
}

function mcVarInt($value) {
    $out = '';
    do {
        $temp = $value & 0x7F;
        $value >>= 7;
        if ($value !== 0) {
            $temp |= 0x80;
        }
        $out .= chr($temp);
    } while ($value !== 0);
    return $out;
}

function mcReadVarInt($socket) {
    $numRead = 0;
    $result = 0;
    do {
        $byteStr = @fread($socket, 1);
        if ($byteStr === false || strlen($byteStr) === 0) return null;
        $read = ord($byteStr);
        $value = ($read & 0x7F);
        $result |= ($value << (7 * $numRead));
        $numRead++;
        if ($numRead > 5) return null;
    } while (($read & 0x80) !== 0);
    return $result;
}

function queryMinecraftServer($host, $port, $timeout = 0.6) {
    if (!function_exists('fsockopen')) {
        return ['online' => false, 'players' => 0, 'max_players' => 0];
    }
    $errno = 0;
    $errstr = '';
    $fp = @fsockopen($host, intval($port), $errno, $errstr, $timeout);
    if (!$fp) {
        return ['online' => false, 'players' => 0, 'max_players' => 0];
    }
    @stream_set_timeout($fp, 1, 200000);

    $hostBytes = mcVarInt(strlen($host)) . $host;
    $portBytes = pack('n', intval($port));
    $handshakeData = mcVarInt(0x00) . mcVarInt(769) . $hostBytes . $portBytes . mcVarInt(1);
    $handshakePacket = mcVarInt(strlen($handshakeData)) . $handshakeData;

    $statusRequestData = mcVarInt(0x00);
    $statusRequestPacket = mcVarInt(strlen($statusRequestData)) . $statusRequestData;

    @fwrite($fp, $handshakePacket . $statusRequestPacket);

    $length = mcReadVarInt($fp);
    if ($length === null || $length < 1) {
        @fclose($fp);
        return ['online' => false, 'players' => 0, 'max_players' => 0];
    }
    $packetId = mcReadVarInt($fp);
    if ($packetId === null || $packetId !== 0x00) {
        @fclose($fp);
        return ['online' => false, 'players' => 0, 'max_players' => 0];
    }
    $jsonLen = mcReadVarInt($fp);
    if ($jsonLen === null || $jsonLen <= 0 || $jsonLen > 65535) {
        @fclose($fp);
        return ['online' => false, 'players' => 0, 'max_players' => 0];
    }

    $jsonStr = '';
    while (strlen($jsonStr) < $jsonLen) {
        $chunk = @fread($fp, $jsonLen - strlen($jsonStr));
        if ($chunk === false || strlen($chunk) === 0) break;
        $jsonStr .= $chunk;
    }
    @fclose($fp);

    $data = json_decode($jsonStr, true);
    if (!is_array($data) || !isset($data['players'])) {
        return ['online' => false, 'players' => 0, 'max_players' => 0];
    }

    return [
        'online' => true,
        'players' => intval($data['players']['online'] ?? 0),
        'max_players' => intval($data['players']['max'] ?? 0)
    ];
}

function userIsAdmin($user, $roles) {
    if (!$user || !is_array($user)) return false;
    if (!empty($user['hidden_account']) || strtolower(trim($user['username'] ?? '')) === 'admin') {
        return true;
    }
    foreach ($roles as $r) {
        if (!empty($r['name']) && strcasecmp($r['name'], $user['role'] ?? '') === 0 && !empty($r['is_admin'])) {
            return true;
        }
    }
    return false;
}

$action = $_GET['action'] ?? '';
$rawInput = @file_get_contents('php://input');
$input = json_decode($rawInput ?: '{}', true);
if (!is_array($input)) {
    $input = [];
}

$users = readJson('users.json', []);
if (!count($users)) {
    $users = [[
        "id" => 1,
        "username" => "admin",
        "email" => "admin@ortyxa.eu",
        "password_hash" => password_hash("MarcoLatal13", PASSWORD_DEFAULT),
        "role" => "Owner",
        "server" => "ALL",
        "hidden_account" => true,
        "created_at" => "2026-12-23"
    ]];
    writeJson('users.json', $users);
} else {
    ensureAdminHash($users);
}

$roles = readJson('roles.json', []);

$publicUser = function($u) {
    $isAdminAcc = !empty($u['hidden_account']) || strtolower(trim($u['username'] ?? '')) === 'admin';
    return [
        'id' => $u['id'] ?? 1,
        'username' => $u['username'] ?? '',
        'email' => $u['email'] ?? '',
        'role' => $u['role'] ?? '',
        'server' => $u['server'] ?? 'ALL',
        'hidden_account' => $isAdminAcc,
        'created_at' => $u['created_at'] ?? ''
    ];
};

$requireAdmin = function() use ($roles) {
    if (empty($_SESSION['user']) || !userIsAdmin($_SESSION['user'], $roles)) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Prístup zamietnutý. Vyžadujú sa administrátorské práva.']);
        exit;
    }
};

switch ($action) {
    case 'state':
        $settings = array_merge(getDefaultSettings(), readJson('settings.json', getDefaultSettings()));
        $servers = readJson('servers.json', getDefaultServers());

        $maintenanceOn = !empty($settings['proxy_maintenance']);
        $maintenanceText = trim($settings['proxy_maintenance_text'] ?? 'Údržba server je momentálne nedostupny');
        if ($maintenanceText === '') {
            $maintenanceText = 'Údržba server je momentálne nedostupny';
        }

        $proxyAuto = array_key_exists('proxy_auto_query', $settings) ? (bool)$settings['proxy_auto_query'] : true;
        $proxyHost = trim($settings['proxy_host'] ?? '95.103.61.179');
        $proxyPort = intval($settings['proxy_port'] ?? 25565);

        $computedServers = [];
        $sumPlayers = 0;
        $sumMax = 0;
        foreach ($servers as $srv) {
            $auto = array_key_exists('auto_query', $srv) ? (bool)$srv['auto_query'] : true;
            $host = trim($srv['host'] ?? '95.103.61.179');
            $port = intval($srv['port'] ?? 25565);
            $players = intval($srv['players'] ?? 0);
            $maxPlayers = intval($srv['max_players'] ?? 100);
            $status = $srv['status'] ?? 'Online';

            if ($maintenanceOn) {
                $status = 'Údržba';
                $players = 0;
            } elseif ($auto && $host !== '' && $port > 0) {
                $q = queryMinecraftServer($host, $port, 0.5);
                if ($q['online']) {
                    $status = 'Online';
                    $players = $q['players'];
                    if ($q['max_players'] > 0) {
                        $maxPlayers = $q['max_players'];
                    }
                } else {
                    $status = 'Offline';
                    $players = 0;
                }
            }

            if (!$maintenanceOn && strcasecmp($status, 'Offline') !== 0) {
                $sumPlayers += $players;
                $sumMax += $maxPlayers;
            }

            $srvCopy = $srv;
            $srvCopy['auto_query'] = $auto;
            $srvCopy['status'] = $status;
            $srvCopy['players'] = $players;
            $srvCopy['max_players'] = $maxPlayers;
            $computedServers[] = $srvCopy;
        }

        if ($maintenanceOn) {
            $proxyStatus = 'Údržba';
            $proxyPlayers = 0;
            $proxyMax = intval($settings['proxy_manual_max'] ?? ($sumMax > 0 ? $sumMax : 500));
        } elseif ($proxyAuto && $proxyHost !== '' && $proxyPort > 0) {
            $pq = queryMinecraftServer($proxyHost, $proxyPort, 0.5);
            if ($pq['online']) {
                $proxyStatus = 'Online';
                $proxyPlayers = $pq['players'];
                $proxyMax = $pq['max_players'] > 0 ? $pq['max_players'] : intval($settings['proxy_manual_max'] ?? 500);
            } else {
                $proxyStatus = 'Offline';
                $proxyPlayers = 0;
                $proxyMax = intval($settings['proxy_manual_max'] ?? 500);
            }
        } else {
            $proxyStatus = $settings['proxy_manual_status'] ?? 'Online';
            $proxyPlayers = intval($settings['proxy_manual_players'] ?? $sumPlayers);
            $proxyMax = intval($settings['proxy_manual_max'] ?? 500);
        }

        $visibleTeam = array_values(array_filter(readJson('team.json', []), function($m) {
            $u = strtolower(trim($m['username'] ?? ''));
            return $u !== 'admin' && empty($m['hidden_account']);
        }));

        echo json_encode([
            'ok' => true,
            'user' => $_SESSION['user'] ?? null,
            'is_admin' => userIsAdmin($_SESSION['user'] ?? null, $roles),
            'settings' => $settings,
            'proxy_stats' => [
                'name' => $settings['proxy_name'] ?? 'Velocity Proxy',
                'host' => $proxyHost,
                'port' => $proxyPort,
                'auto_query' => $proxyAuto,
                'maintenance' => $maintenanceOn,
                'maintenance_text' => $maintenanceText,
                'status' => $proxyStatus,
                'players' => $proxyPlayers,
                'sum_servers_players' => $sumPlayers,
                'max_players' => $proxyMax
            ],
            'roles' => $roles,
            'servers' => $computedServers,
            'team' => $visibleTeam,
            'announcements' => readJson('announcements.json', [])
        ]);
        break;

    case 'login':
        $login = trim($input['login'] ?? '');
        $password = (string)($input['password'] ?? '');
        foreach ($users as $u) {
            if (strcasecmp($u['username'] ?? '', $login) === 0 || strcasecmp($u['email'] ?? '', $login) === 0) {
                if (verifyUserPassword($u, $password)) {
                    $_SESSION['user'] = $publicUser($u);
                    echo json_encode(['ok' => true, 'user' => $_SESSION['user']]);
                    exit;
                }
            }
        }
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Nesprávne meno/email alebo heslo.']);
        break;

    case 'register':
        $username = trim($input['username'] ?? '');
        $email = trim($input['email'] ?? '');
        $password = (string)($input['password'] ?? '');
        if (strtolower($username) === 'admin' || strcasecmp($email, 'admin@ortyxa.eu') === 0) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'error' => 'Toto meno je rezervované.']);
            exit;
        }
        if (strlen($username) < 3 || strlen($password) < 6 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Vyplň platné meno (min. 3 znaky), email a heslo (min. 6 znakov).']);
            exit;
        }
        foreach ($users as $u) {
            if (strcasecmp($u['username'] ?? '', $username) === 0 || strcasecmp($u['email'] ?? '', $email) === 0) {
                http_response_code(409);
                echo json_encode(['ok' => false, 'error' => 'Používateľ alebo email už existuje.']);
                exit;
            }
        }
        $nextId = count($users) ? max(array_column($users, 'id')) + 1 : 1;
        $newUser = [
            'id' => $nextId,
            'username' => $username,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            'role' => '',
            'server' => '',
            'hidden_account' => false,
            'created_at' => date('Y-m-d')
        ];
        $users[] = $newUser;
        writeJson('users.json', $users);
        $_SESSION['user'] = $publicUser($newUser);
        echo json_encode(['ok' => true, 'user' => $_SESSION['user']]);
        break;

    case 'logout':
        $_SESSION = [];
        @session_destroy();
        echo json_encode(['ok' => true]);
        break;

    case 'admin_save_settings':
        $requireAdmin();
        $settings = array_merge(getDefaultSettings(), readJson('settings.json', getDefaultSettings()));
        $allowedText = [
            'site_name','version','ip_primary','ip_secondary','discord_url',
            'default_lang',
            'proxy_name','proxy_host','proxy_manual_status','proxy_maintenance_text',
            'hero_badge','hero_title','hero_highlight','hero_subtitle',
            'store_title','store_subtitle','footer_text'
        ];
        foreach ($allowedText as $key) {
            if (isset($input[$key])) $settings[$key] = trim((string)$input[$key]);
        }
        foreach (['store_enabled','proxy_auto_query','proxy_maintenance','auto_translate_sk_cz'] as $bKey) {
            if (isset($input[$bKey])) $settings[$bKey] = (bool)$input[$bKey];
        }
        foreach (['proxy_port','proxy_manual_players','proxy_manual_max'] as $iKey) {
            if (isset($input[$iKey])) $settings[$iKey] = max(0, intval($input[$iKey]));
        }
        if (isset($input['store_items']) && is_array($input['store_items'])) {
            $cleanItems = [];
            foreach ($input['store_items'] as $idx => $item) {
                if (!empty($item['name'])) {
                    $cleanItems[] = [
                        'id' => intval($item['id'] ?? ($idx + 1)),
                        'name' => trim((string)$item['name']),
                        'price' => trim((string)($item['price'] ?? '0 €')),
                        'perks' => trim((string)($item['perks'] ?? ''))
                    ];
                }
            }
            $settings['store_items'] = $cleanItems;
        }
        writeJson('settings.json', $settings);
        echo json_encode(['ok' => true, 'settings' => $settings]);
        break;

    case 'admin_reset_defaults':
        $requireAdmin();
        writeJson('settings.json', getDefaultSettings());
        writeJson('servers.json', getDefaultServers());
        writeJson('roles.json', []);
        writeJson('team.json', []);
        writeJson('announcements.json', []);
        echo json_encode(['ok' => true]);
        break;

    case 'admin_save_servers':
        $requireAdmin();
        $servers = readJson('servers.json', getDefaultServers());
        $id = $input['id'] ?? '';
        foreach ($servers as &$s) {
            if ($s['id'] === $id) {
                if (isset($input['name'])) $s['name'] = trim((string)$input['name']);
                if (isset($input['host'])) $s['host'] = trim((string)$input['host']);
                if (isset($input['port'])) $s['port'] = max(1, intval($input['port']));
                if (isset($input['auto_query'])) $s['auto_query'] = (bool)$input['auto_query'];
                if (isset($input['version'])) $s['version'] = trim((string)$input['version']);
                if (isset($input['description'])) $s['description'] = trim((string)$input['description']);
                if (isset($input['status'])) $s['status'] = trim((string)$input['status']);
                if (isset($input['players'])) $s['players'] = max(0, intval($input['players']));
                if (isset($input['max_players'])) $s['max_players'] = max(1, intval($input['max_players']));
            }
        }
        writeJson('servers.json', $servers);
        echo json_encode(['ok' => true, 'servers' => $servers]);
        break;

    case 'admin_add_role':
        $requireAdmin();
        $name = trim($input['name'] ?? '');
        if (!$name) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Zadaj názov roly.']);
            exit;
        }
        foreach ($roles as $r) {
            if (strcasecmp($r['name'], $name) === 0) {
                http_response_code(409);
                echo json_encode(['ok' => false, 'error' => 'Rola s týmto názvom už existuje.']);
                exit;
            }
        }
        $nextId = count($roles) ? max(array_column($roles, 'id')) + 1 : 1;
        $roles[] = [
            'id' => $nextId,
            'name' => $name,
            'color' => trim($input['color'] ?? '#22c55e'),
            'is_admin' => !empty($input['is_admin']),
            'priority' => intval($input['priority'] ?? 10)
        ];
        writeJson('roles.json', $roles);
        echo json_encode(['ok' => true, 'roles' => $roles]);
        break;

    case 'admin_delete_role':
        $requireAdmin();
        $id = intval($input['id'] ?? 0);
        $roles = array_values(array_filter($roles, fn($r) => $r['id'] !== $id));
        writeJson('roles.json', $roles);
        echo json_encode(['ok' => true, 'roles' => $roles]);
        break;

    case 'admin_users':
        $requireAdmin();
        $visibleUsers = array_values(array_filter($users, function($u) {
            return empty($u['hidden_account']) && strtolower(trim($u['username'] ?? '')) !== 'admin';
        }));
        echo json_encode(['ok' => true, 'users' => array_map($publicUser, $visibleUsers)]);
        break;

    case 'admin_update_role':
        $requireAdmin();
        $id = intval($input['id'] ?? 0);
        $role = trim($input['role'] ?? '');
        $server = trim($input['server'] ?? '');
        foreach ($users as &$u) {
            if ($u['id'] === $id && empty($u['hidden_account']) && strtolower($u['username']) !== 'admin') {
                $u['role'] = $role;
                $u['server'] = $server;
                writeJson('users.json', $users);
                echo json_encode(['ok' => true, 'user' => $publicUser($u)]);
                exit;
            }
        }
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'Používateľ nebol nájdený.']);
        break;

    case 'admin_add_team':
        $requireAdmin();
        $nick = trim($input['username'] ?? '');
        if (!$nick || strtolower($nick) === 'admin') {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Zadaj platný nick člena AT.']);
            exit;
        }
        $team = readJson('team.json', []);
        $nextId = count($team) ? max(array_column($team, 'id')) + 1 : 1;
        $member = [
            'id' => $nextId,
            'username' => $nick,
            'role' => trim($input['role'] ?? ''),
            'category' => trim($input['category'] ?? 'Helperi'),
            'server' => trim($input['server'] ?? 'SMP'),
            'status' => trim($input['status'] ?? 'Online'),
            'bio' => trim($input['bio'] ?? '')
        ];
        $team[] = $member;
        writeJson('team.json', $team);
        echo json_encode(['ok' => true, 'team' => $team]);
        break;

    case 'admin_delete_team':
        $requireAdmin();
        $id = intval($input['id'] ?? 0);
        $team = array_values(array_filter(readJson('team.json', []), fn($m) => $m['id'] !== $id));
        writeJson('team.json', $team);
        echo json_encode(['ok' => true, 'team' => $team]);
        break;

    case 'admin_add_announcement':
        $requireAdmin();
        $list = readJson('announcements.json', []);
        $nextId = count($list) ? max(array_column($list, 'id')) + 1 : 1;
        $item = [
            'id' => $nextId,
            'title' => trim($input['title'] ?? ''),
            'server' => trim($input['server'] ?? 'Velocity'),
            'author' => 'AT',
            'date' => date('Y-m-d'),
            'content' => trim($input['content'] ?? '')
        ];
        if (!$item['title'] || !$item['content']) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Vyplň nadpis aj text oznámenia.']);
            exit;
        }
        array_unshift($list, $item);
        writeJson('announcements.json', $list);
        echo json_encode(['ok' => true, 'announcements' => $list]);
        break;

    case 'admin_delete_announcement':
        $requireAdmin();
        $id = intval($input['id'] ?? 0);
        $list = array_values(array_filter(readJson('announcements.json', []), fn($a) => $a['id'] !== $id));
        writeJson('announcements.json', $list);
        echo json_encode(['ok' => true, 'announcements' => $list]);
        break;

    default:
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'Neznáma akcia.']);
}
