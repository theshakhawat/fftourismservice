<?php

namespace App\Http\Requests\Admin;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

/**
 * Writing or editing a blog post: text, cover photo, category, tags and when it goes live.
 */
class StoreBlogPostRequest extends FormRequest
{
    /**
     * Most tags a post can have.
     */
    public const int MAX_TAGS = 10;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Trim text, normalise tags and read the switches.
     */
    protected function prepareForValidation(): void
    {
        $slug = trim((string) $this->input('slug'));

        $this->merge([
            'title' => trim((string) $this->input('title')),
            'slug' => $slug === '' ? null : Str::slug($slug),
            'excerpt' => trim((string) $this->input('excerpt')) ?: null,
            'body' => trim((string) $this->input('body')),
            'blog_category_id' => $this->input('blog_category_id') ?: null,
            'tags' => collect((array) $this->input('tags'))
                ->map(fn (mixed $tag) => is_string($tag) ? Str::of($tag)->squish()->lower()->value() : $tag)
                ->filter(fn (mixed $tag) => $tag !== '' && $tag !== null)
                ->unique()
                ->values()
                ->all(),
            'is_featured' => $this->boolean('is_featured'),
            'allow_comments' => $this->boolean('allow_comments'),
            'remove_image' => $this->boolean('remove_image'),
            'publish_at' => $this->input('publish_at') ?: null,
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:180'],
            'slug' => ['nullable', 'string', 'max:190', Rule::unique(BlogPost::class, 'slug')->ignore($this->route('post'))],
            'excerpt' => ['nullable', 'string', 'max:300'],
            'body' => ['required', 'string', 'max:100000'],
            'image' => ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max('4mb')],
            'remove_image' => ['boolean'],
            'blog_category_id' => ['nullable', 'integer', Rule::exists(BlogCategory::class, 'id')],
            'tags' => ['array', 'max:'.self::MAX_TAGS],
            'tags.*' => ['string', 'max:40'],
            'is_featured' => ['boolean'],
            'allow_comments' => ['boolean'],
            'status' => ['required', Rule::in(['draft', 'published', 'scheduled'])],
            'publish_at' => ['nullable', 'required_if:status,scheduled', 'date', 'after:now'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'body.required' => 'Write something before saving the post.',
            'slug.unique' => 'Another post already uses this link.',
            'image.max' => 'The photo must be 4 MB or smaller.',
            'publish_at.required_if' => 'Choose when the post should go live.',
            'publish_at.after' => 'Choose a time in the future, or publish now.',
            'tags.max' => 'Use up to '.self::MAX_TAGS.' tags.',
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'blog_category_id' => 'category',
            'tags.*' => 'tag',
            'publish_at' => 'publish time',
        ];
    }

    /**
     * The post's fields ready to save; the photo is handled separately.
     * Without a link (slug), one is made from the title.
     *
     * @return array<string, mixed>
     */
    public function postDetails(?BlogPost $post = null): array
    {
        $details = $this->safe()->only([
            'title', 'excerpt', 'body', 'blog_category_id', 'tags', 'is_featured', 'allow_comments',
        ]);

        $details['slug'] = $this->validated('slug') ?? BlogPost::uniqueSlugFor($details['title'], $post?->id);
        $details['published_at'] = $this->publishedAt($post);

        return $details;
    }

    /**
     * When the post goes live: never for drafts, the chosen time when scheduled,
     * and for "publish now" the original date of an already published post, otherwise now.
     */
    private function publishedAt(?BlogPost $post): ?Carbon
    {
        return match ($this->validated('status')) {
            'draft' => null,
            'scheduled' => Carbon::parse($this->validated('publish_at')),
            default => $post?->isPublished() ? $post->published_at : now(),
        };
    }
}
