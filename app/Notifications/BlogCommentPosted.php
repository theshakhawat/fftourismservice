<?php

namespace App\Notifications;

use App\Models\BlogComment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Str;

/**
 * Tells admins that a visitor commented on a blog post.
 * Stored in the database and shown in the admin panel's notification bell.
 */
class BlogCommentPosted extends Notification
{
    use Queueable;

    public function __construct(public BlogComment $comment) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Data stored with the notification. `title`, `body` and `url` are what the panel displays.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $comment = $this->comment;

        return [
            'kind' => 'comment',
            'comment_id' => $comment->id,
            'title' => $comment->parent_id
                ? "{$comment->name} replied on \"{$comment->post->title}\""
                : "New comment from {$comment->name}",
            'body' => Str::limit($comment->body, 120),
            'sender' => $comment->name,
            'url' => route('admin.comments.index', absolute: false),
        ];
    }
}
