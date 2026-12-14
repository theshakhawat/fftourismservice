<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Names and icons of the tour types that used to be fixed in code.
     *
     * @var array<string, array{name: string, icon: string}>
     */
    private const array FORMER_TYPES = [
        'beach' => ['name' => 'Beach Tour', 'icon' => 'palmtree'],
        'hill' => ['name' => 'Hill Tour', 'icon' => 'mountain'],
        'nature' => ['name' => 'Nature Tour', 'icon' => 'trees'],
        'international' => ['name' => 'International Tour', 'icon' => 'globe'],
    ];

    /**
     * Link packages to a tour type record instead of a fixed text value,
     * creating a tour type for every value packages already use.
     */
    public function up(): void
    {
        Schema::table('tour_packages', function (Blueprint $table) {
            $table->foreignId('tour_type_id')->nullable()->after('slug')->constrained()->restrictOnDelete();
        });

        $knownOrder = array_flip(array_keys(self::FORMER_TYPES));
        $usedTypes = DB::table('tour_packages')
            ->distinct()
            ->pluck('tour_type')
            ->sortBy(fn (string $slug) => $knownOrder[$slug] ?? PHP_INT_MAX);

        foreach ($usedTypes->values() as $order => $slug) {
            $type = self::FORMER_TYPES[$slug] ?? ['name' => ucfirst($slug).' Tour', 'icon' => 'compass'];

            $typeId = DB::table('tour_types')->insertGetId([
                'name' => $type['name'],
                'slug' => $slug,
                'icon' => $type['icon'],
                'sort_order' => $order + 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            DB::table('tour_packages')->where('tour_type', $slug)->update(['tour_type_id' => $typeId]);
        }

        Schema::table('tour_packages', function (Blueprint $table) {
            $table->dropIndex(['tour_type']);
            $table->dropColumn('tour_type');
        });
    }

    /**
     * Put the text column back, filled from the linked tour type.
     */
    public function down(): void
    {
        Schema::table('tour_packages', function (Blueprint $table) {
            $table->string('tour_type')->default('nature')->index()->after('slug');
        });

        foreach (DB::table('tour_types')->get(['id', 'slug']) as $type) {
            DB::table('tour_packages')->where('tour_type_id', $type->id)->update(['tour_type' => $type->slug]);
        }

        Schema::table('tour_packages', function (Blueprint $table) {
            $table->dropConstrainedForeignId('tour_type_id');
        });
    }
};
