<?php

namespace App\Http\Resources;

use App\Models\TourPackage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/**
 * @mixin TourPackage
 */
class TourPackageResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'tour_type' => $this->whenLoaded('tourType', fn () => $this->tourType?->name),
            'duration' => $this->duration_label,
            'price' => $this->price,
            'image' => $this->image ? Storage::disk('public')->url($this->image) : null,
            'inclusions' => $this->inclusions ?? [],
            'destination' => $this->whenLoaded('destination', fn () => $this->destination?->name),
        ];
    }
}
