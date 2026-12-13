<?php

namespace Database\Seeders\Concerns;

use Illuminate\Http\File;
use Illuminate\Support\Facades\Storage;

trait StoresSeedImages
{
    /**
     * Copy a sample image from database/seeders/images into the public disk,
     * exactly like an uploaded file, and return its path on that disk.
     *
     * Example: storeSeedImage('destinations/coxs-bazar.jpg') stores the file at
     * storage/app/public/destinations/coxs-bazar.jpg and returns "destinations/coxs-bazar.jpg".
     */
    protected function storeSeedImage(string $relativePath): string
    {
        $disk = Storage::disk('public');

        if (! $disk->exists($relativePath)) {
            $disk->putFileAs(
                dirname($relativePath),
                new File(database_path('seeders/images/'.$relativePath)),
                basename($relativePath),
            );
        }

        return $relativePath;
    }
}
