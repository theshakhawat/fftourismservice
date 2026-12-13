<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Development accounts with known passwords. Never runs in production.
 *
 *   Admin: admin@fnftourism.test / password
 *   User:  user@fnftourism.test  / password
 */
class UserSeeder extends Seeder
{
    public const string PASSWORD = 'password';

    /**
     * @var array<int, array{name: string, email: string, phone: string, role: UserRole}>
     */
    private const array ACCOUNTS = [
        [
            'name' => 'FNF Admin',
            'email' => 'admin@fnftourism.test',
            'phone' => '+880 1700-000001',
            'role' => UserRole::Admin,
        ],
        [
            'name' => 'Demo Traveler',
            'email' => 'user@fnftourism.test',
            'phone' => '+880 1700-000002',
            'role' => UserRole::User,
        ],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn('Skipping UserSeeder: development accounts are never created in production.');

            return;
        }

        foreach (self::ACCOUNTS as $account) {
            $user = User::firstOrNew(['email' => $account['email']]);

            $user->forceFill([
                'name' => $account['name'],
                'phone' => $account['phone'],
                'role' => $account['role'],
                'password' => self::PASSWORD,
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        }
    }
}
