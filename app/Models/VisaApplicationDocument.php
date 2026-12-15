<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

/**
 * A file a traveler uploaded for one of the visa's required documents, e.g. a passport scan.
 * Files live on the private "local" disk and are only served to admins.
 */
#[Fillable(['requirement', 'is_optional', 'original_name', 'path', 'mime_type', 'size'])]
class VisaApplicationDocument extends Model
{
    /**
     * Private disk the uploaded files are stored on.
     */
    public const string DISK = 'local';

    /**
     * Remove the file when its record is deleted.
     */
    protected static function booted(): void
    {
        static::deleted(function (VisaApplicationDocument $document): void {
            Storage::disk(self::DISK)->delete($document->path);
        });
    }

    /**
     * @return BelongsTo<VisaApplication, $this>
     */
    public function visaApplication(): BelongsTo
    {
        return $this->belongsTo(VisaApplication::class);
    }

    /**
     * Whether browsers can show the file inline (images and PDFs).
     */
    public function isPreviewable(): bool
    {
        return in_array($this->mime_type, ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'], true);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_optional' => 'boolean',
            'size' => 'integer',
        ];
    }
}
