export default function AuthHeading({ title, description }) {
    return (
        <div className="mb-8">
            <h1 className="font-display text-[28px] leading-tight font-bold tracking-tight text-ink sm:text-[32px]">{title}</h1>
            {description && <p className="mt-2 text-sm leading-relaxed text-gray-500">{description}</p>}
        </div>
    );
}
