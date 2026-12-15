<?php

namespace App\Models;

use App\Enums\SubscriberStatus;
use Database\Factories\NewsletterSubscriberFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * An email address on the newsletter list. The uuid is the public id (admin links, future
 * unsubscribe links); the numeric id stays the primary key.
 */
#[Fillable(['email', 'status'])]
class NewsletterSubscriber extends Model
{
    /** @use HasFactory<NewsletterSubscriberFactory> */
    use HasFactory, HasUuids;

    /**
     * The model's default values for attributes.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'status' => 'subscribed',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => SubscriberStatus::class,
        ];
    }

    /**
     * Columns that get a generated uuid.
     *
     * @return array<int, string>
     */
    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    /**
     * Put an email on the list, or back on it if it had unsubscribed.
     */
    public static function subscribe(string $email): self
    {
        return static::query()->updateOrCreate(
            ['email' => strtolower(trim($email))],
            ['status' => SubscriberStatus::Subscribed],
        );
    }

    #[Scope]
    protected function search(Builder $query, string $term): void
    {
        $query->where('email', 'like', "%{$term}%");
    }

    public function isSubscribed(): bool
    {
        return $this->status === SubscriberStatus::Subscribed;
    }
}
