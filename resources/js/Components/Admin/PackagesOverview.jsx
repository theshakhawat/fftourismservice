import { Package, Star } from 'lucide-react';
import PanelCard from '@/Components/Panel/PanelCard';
import { formatPrice } from '@/Utils/format';

export default function PackagesOverview({ packages }) {
    return (
        <PanelCard title="Tour Packages" description="Catalogue in display order" bodyClassName="p-0 sm:p-0 mt-4">
            {packages.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                    <Package className="size-8 text-gray-300" />
                    <p className="mt-2 text-sm font-medium text-ink">No packages yet</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-sm">
                        <thead>
                            <tr className="border-y border-gray-100 bg-gray-50/70 text-left text-[11px] tracking-wide text-gray-500 uppercase">
                                <th className="px-5 py-2.5 font-semibold sm:px-6">Package</th>
                                <th className="px-3 py-2.5 font-semibold">Type</th>
                                <th className="px-3 py-2.5 font-semibold">Duration</th>
                                <th className="px-3 py-2.5 text-right font-semibold">Price / person</th>
                                <th className="px-5 py-2.5 text-right font-semibold sm:px-6">Homepage</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {packages.map((tourPackage) => (
                                <tr key={tourPackage.id} className="transition-colors hover:bg-gray-50/60">
                                    <td className="px-5 py-3 sm:px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                {tourPackage.image && (
                                                    <img src={tourPackage.image} alt="" className="size-full object-cover" loading="lazy" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-ink">{tourPackage.title}</p>
                                                <p className="truncate text-xs text-gray-500">{tourPackage.destination ?? '—'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-gray-600">{tourPackage.type}</td>
                                    <td className="px-3 py-3 whitespace-nowrap text-gray-600">{tourPackage.duration}</td>
                                    <td className="px-3 py-3 text-right font-semibold whitespace-nowrap text-ink tabular-nums">
                                        {formatPrice(tourPackage.price)}
                                    </td>
                                    <td className="px-5 py-3 text-right sm:px-6">
                                        {tourPackage.is_featured ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                                <Star className="size-3 fill-current" /> Featured
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400">Not featured</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PanelCard>
    );
}
