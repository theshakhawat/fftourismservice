<?php

namespace App\Providers;

use App\Models\Setting;
use Illuminate\Database\QueryException;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->app->afterResolving('mail.manager', function (): void {
            try {
                Setting::applyMailSettings();
            } catch (QueryException) {
                // The settings table is not there yet (fresh install): keep the .env mail settings.
            }
        });
    }
}
