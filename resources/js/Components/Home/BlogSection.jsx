import BlogCard from '@/Components/Cards/BlogCard';
import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';

export default function BlogSection({ posts = [], section }) {
    if (posts.length === 0) {
        return null;
    }

    return (
        <section id="blog" className="py-12 lg:py-14">
            <Container>
                <SectionHeader
                    tag={section.tag}
                    title={section.title}
                    description={section.description}
                    action={{ label: 'View All Blogs', href: '/blog' }}
                />
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.map((post) => (
                        <BlogCard key={post.id} post={post} />
                    ))}
                </div>
            </Container>
        </section>
    );
}
