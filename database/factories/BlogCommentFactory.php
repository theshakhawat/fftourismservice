<?php

namespace Database\Factories;

use App\Models\BlogComment;
use App\Models\BlogPost;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BlogComment>
 */
class BlogCommentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'blog_post_id' => BlogPost::factory(),
            'parent_id' => null,
            'user_id' => null,
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'body' => fake()->sentences(2, true),
            'is_visible' => true,
            'is_admin_reply' => false,
            'ip_address' => fake()->ipv4(),
        ];
    }

    /**
     * Indicate that an admin hid the comment.
     */
    public function hidden(): static
    {
        return $this->state(fn (array $attributes) => ['is_visible' => false]);
    }
}
