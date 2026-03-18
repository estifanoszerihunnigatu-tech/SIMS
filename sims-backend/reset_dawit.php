<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
$user = DB::table('users')->where('email', 'dawitmenberu@gmail.com')->first();
if ($user) {
    DB::table('users')->where('email', 'dawitmenberu@gmail.com')->update([
        'password' => bcrypt('supervisor123')
    ]);
    echo 'Password reset successfully for: ' . $user->email . PHP_EOL;
} else {
    echo 'User not found' . PHP_EOL;
}
