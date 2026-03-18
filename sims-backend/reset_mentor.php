<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
DB::table('users')->where('email', 'gelanotesfaye@gmail.com')->update([
    'password' => bcrypt('mentor123')
]);
echo 'Password reset successfully for: gelanotesfaye@gmail.com' . PHP_EOL;
