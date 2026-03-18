<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
$users = DB::select('SELECT id, name, email, role FROM users ORDER BY role');
foreach($users as $u) {
    echo $u->id . ' | ' . str_pad($u->role, 12) . ' | ' . $u->name . ' | ' . $u->email . PHP_EOL;
}
