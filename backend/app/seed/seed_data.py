import os
from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.core.config import settings
from app.core.security import get_password_hash
from app.db.base import (
    AboutPage,
    Category,
    Comment,
    ContactMessage,
    Post,
    PostReaction,
    Review,
    Tag,
    User,
)
from app.db.base_class import Base
from app.db.session import SessionLocal, engine
from app.models.user import Profile
from app.utils.slugify import slugify

TARGET_POST_COUNT = max(24, int(os.getenv("TEACHBLOG_SEED_POST_COUNT", "300")))

AVATAR_URLS = [
    "https://i.pravatar.cc/300?img=12",
    "https://i.pravatar.cc/300?img=18",
    "https://i.pravatar.cc/300?img=23",
    "https://i.pravatar.cc/300?img=28",
    "https://i.pravatar.cc/300?img=32",
    "https://i.pravatar.cc/300?img=41",
    "https://i.pravatar.cc/300?img=45",
    "https://i.pravatar.cc/300?img=52",
    "https://i.pravatar.cc/300?img=58",
]

CATEGORY_SPECS = [
    ("Engineering", "Architecture, APIs, backend delivery, and code quality."),
    ("Learning", "Practical study systems, tutorials, and technical growth."),
    ("Design", "Editorial UI, UX systems, branding, and product clarity."),
    ("AI", "Applied AI workflows, evaluation, prompting, and automation."),
    ("Product", "Roadmaps, priorities, feedback loops, and decision making."),
    ("DevOps", "Deployments, observability, pipelines, and operational health."),
    ("Security", "Safer defaults, auth, permissions, and application hardening."),
    ("Career", "Writing, leadership, habits, mentoring, and professional growth."),
]

TAG_NAMES = [
    "FastAPI",
    "React",
    "PostgreSQL",
    "UX",
    "Productivity",
    "TypeScript",
    "DevOps",
    "Security",
    "Testing",
    "API Design",
    "CI/CD",
    "SEO",
    "Accessibility",
    "AI",
    "Leadership",
    "Performance",
    "Content Strategy",
    "Career Growth",
    "Analytics",
    "Design Systems",
]

POST_IMAGE_POOLS = {
    "engineering": [
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1600&q=80",
    ],
    "learning": [
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1600&q=80",
    ],
    "design": [
        "https://images.unsplash.com/photo-1496171367470-9ed9a91ea931?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
    ],
    "ai": [
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=80",
    ],
    "product": [
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&q=80",
    ],
    "devops": [
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
    ],
    "security": [
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1600&q=80",
    ],
    "career": [
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=80",
    ],
}

CATEGORY_TAG_MAP = {
    "engineering": ["FastAPI", "PostgreSQL", "API Design", "Testing", "Performance"],
    "learning": ["Productivity", "Career Growth", "Testing", "React", "Accessibility"],
    "design": ["UX", "Design Systems", "Accessibility", "SEO", "Content Strategy"],
    "ai": ["AI", "API Design", "Analytics", "Performance", "Security"],
    "product": ["Leadership", "Content Strategy", "Analytics", "UX", "SEO"],
    "devops": ["DevOps", "CI/CD", "Performance", "Security", "PostgreSQL"],
    "security": ["Security", "API Design", "Testing", "DevOps", "Performance"],
    "career": ["Career Growth", "Leadership", "Productivity", "Content Strategy", "SEO"],
}

TOPICS_BY_CATEGORY = {
    "engineering": [
        "FastAPI Service Layers",
        "Database Query Tuning",
        "Reliable Background Jobs",
        "API Contract Design",
        "Schema Validation Workflows",
        "Readable Test Suites",
        "PostgreSQL Index Strategy",
        "Error Handling Patterns",
    ],
    "learning": [
        "Developer Study Systems",
        "Practical Note Taking",
        "Portfolio Writing Habits",
        "Focused Debugging Sessions",
        "Technical Reading Plans",
        "Consistent Practice Loops",
        "Peer Learning Rituals",
        "Sustainable Skill Growth",
    ],
    "design": [
        "Editorial Homepage Layouts",
        "Design System Foundations",
        "Accessible Component Patterns",
        "Strong Article Typography",
        "Content First Navigation",
        "Visual Hierarchy Audits",
        "Mobile Reading Flows",
        "Brand Consistency Checks",
    ],
    "ai": [
        "Prompt Evaluation Workflows",
        "Assistant Reliability Reviews",
        "Production AI Guardrails",
        "Knowledge Retrieval Patterns",
        "Workflow Automation Design",
        "AI Assisted Research Pipelines",
        "Human in the Loop Review",
        "Model Output Quality Checks",
    ],
    "product": [
        "Roadmap Prioritization",
        "Feedback Triage Systems",
        "Product Discovery Rituals",
        "Metric Driven Decisions",
        "Launch Readiness Reviews",
        "Editorial Feature Planning",
        "Stakeholder Alignment",
        "Retention Improvement Loops",
    ],
    "devops": [
        "CI Pipeline Stability",
        "Blue Green Deployments",
        "Service Health Dashboards",
        "Rollback Playbooks",
        "Release Checklists",
        "Container Runtime Hygiene",
        "Monitoring Signal Quality",
        "Incident Review Notes",
    ],
    "security": [
        "JWT Token Hygiene",
        "Role Based Access Control",
        "Input Validation Coverage",
        "File Upload Hardening",
        "Permission Review Routines",
        "Password Reset Flows",
        "Session Revocation Strategy",
        "Safer Admin Operations",
    ],
    "career": [
        "Developer Writing Skills",
        "Technical Mentoring",
        "Interview Storytelling",
        "Healthy Feedback Habits",
        "Leadership Through Reviews",
        "Career Progression Plans",
        "Public Portfolio Strategy",
        "Cross Functional Communication",
    ],
}

TITLE_PATTERNS = [
    "Practical {topic} for modern teams",
    "How to improve {topic} without slowing delivery",
    "A field guide to {topic} in production",
    "What strong teams get right about {topic}",
    "{topic} playbook for a scaling blog platform",
]

COMMENT_TEMPLATES = [
    "This is a strong walkthrough of {title}. The examples feel close to real delivery work.",
    "Helpful angle on {category}. I would like a follow-up article with a deeper checklist.",
    "The pacing here is good. {title} feels specific enough to reuse on a real project.",
    "This would be useful for onboarding. The section structure makes the idea easy to scan.",
    "Good balance between strategy and execution. The examples keep the article grounded.",
    "This is exactly the kind of practical writing I want from a technical blog.",
]

REVIEW_TEMPLATES = [
    "Clear structure and realistic tradeoffs throughout the article.",
    "Useful reference piece with practical examples and good pacing.",
    "Strong article for demo data because it reads like a real editorial post.",
    "Good summary of the topic and the examples feel usable in production.",
    "The framing is clean and the article stays focused on useful decisions.",
]

CONTACT_SUBJECTS = [
    "Guest post inquiry",
    "Feature request",
    "Advertising question",
    "Partnership discussion",
    "Editorial feedback",
    "Newsletter idea",
    "Speaking invitation",
    "Bug report",
    "Community support",
    "Content collaboration",
]

USER_SPECS = [
    {
        "full_name": "TeachBlog Admin",
        "username": "admin",
        "email": settings.default_admin_email,
        "password": settings.default_admin_password,
        "is_admin": True,
        "bio": "Platform administrator for TeachBlog.",
        "avatar_url": AVATAR_URLS[0],
    },
    {
        "full_name": "Sara Ahmed",
        "username": "user1",
        "email": "user1@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "Frontend engineer writing about design systems and practical learning.",
        "avatar_url": AVATAR_URLS[1],
    },
    {
        "full_name": "Hamza Khan",
        "username": "hamza",
        "email": "user2@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "Backend developer sharing API, data, and architecture notes.",
        "avatar_url": AVATAR_URLS[2],
    },
    {
        "full_name": "Aisha Noor",
        "username": "aisha",
        "email": "user3@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "Product designer focused on editorial systems and interface clarity.",
        "avatar_url": AVATAR_URLS[3],
    },
    {
        "full_name": "Bilal Hussain",
        "username": "bilal",
        "email": "user4@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "DevOps engineer covering deployment safety and monitoring habits.",
        "avatar_url": AVATAR_URLS[4],
    },
    {
        "full_name": "Zara Iqbal",
        "username": "zara",
        "email": "user5@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "Technical writer who turns product and engineering work into readable guides.",
        "avatar_url": AVATAR_URLS[5],
    },
    {
        "full_name": "Ibrahim Ali",
        "username": "ibrahim",
        "email": "user6@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "Security minded engineer documenting auth, validation, and safer defaults.",
        "avatar_url": AVATAR_URLS[6],
    },
    {
        "full_name": "Maryam Faisal",
        "username": "maryam",
        "email": "user7@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "Product lead interested in roadmaps, research, and decision quality.",
        "avatar_url": AVATAR_URLS[7],
    },
    {
        "full_name": "Usman Tariq",
        "username": "usman",
        "email": "user8@teachblog.com",
        "password": "User@12345",
        "is_admin": False,
        "bio": "Career mentor writing about reviews, communication, and growth.",
        "avatar_url": AVATAR_URLS[8],
    },
]


def unique_values(values: list[str]) -> list[str]:
    seen: set[str] = set()
    ordered: list[str] = []
    for value in values:
        if value in seen:
            continue
        seen.add(value)
        ordered.append(value)
    return ordered


def get_or_create_user(
    db,
    *,
    full_name: str,
    username: str,
    email: str,
    password: str,
    is_admin: bool,
    bio: str,
    avatar_url: str | None = None,
) -> User:
    user = db.scalar(select(User).where(User.email == email.lower()))
    if user:
        user.is_active = True
        if is_admin:
            user.is_admin = True
        if not user.profile:
            user.profile = Profile()
        if not user.profile.bio:
            user.profile.bio = bio
        if avatar_url and not user.profile.avatar_url:
            user.profile.avatar_url = avatar_url
        return user

    user = User(
        full_name=full_name,
        username=username.lower(),
        email=email.lower(),
        password_hash=get_password_hash(password),
        is_admin=is_admin,
        is_active=True,
        profile=Profile(bio=bio, avatar_url=avatar_url),
    )
    db.add(user)
    db.flush()
    return user


def get_or_create_category(db, name: str, description: str) -> Category:
    slug = slugify(name)
    category = db.scalar(select(Category).where(Category.slug == slug))
    if category:
        if not category.description:
            category.description = description
        return category
    category = Category(name=name, slug=slug, description=description)
    db.add(category)
    db.flush()
    return category


def get_or_create_tag(db, name: str) -> Tag:
    slug = slugify(name)
    tag = db.scalar(select(Tag).where(Tag.slug == slug))
    if tag:
        return tag
    tag = Tag(name=name, slug=slug)
    db.add(tag)
    db.flush()
    return tag


def build_excerpt(topic: str, category_name: str, index: int) -> str:
    audiences = [
        "small product teams",
        "editorial engineering teams",
        "growing startups",
        "busy developers",
        "content focused platforms",
        "teams modernizing delivery",
    ]
    return (
        f"{topic} gets easier when {audiences[index % len(audiences)]} work with clear "
        f"ownership, measurable checkpoints, and practical routines. This article focuses on "
        f"{category_name.lower()} decisions that can be applied immediately on a real blog platform."
    )


def build_content(topic: str, category_name: str, tag_names: list[str], index: int) -> str:
    framing = [
        "teams often lose momentum when ownership is vague and every change feels bigger than it is",
        "projects stay healthier when the system design is readable before the implementation gets clever",
        "quality improves when small routines are repeated consistently instead of solved from scratch each sprint",
        "the strongest delivery teams make operational details visible instead of hiding them behind intuition",
        "good product work depends on turning abstract goals into decisions that can actually be reviewed",
    ]
    execution = [
        "A useful baseline is to define the workflow, the edge cases, and the review criteria before shipping.",
        "In practice, this means choosing stable defaults, tightening the feedback loop, and reducing accidental complexity.",
        "The most reliable teams write down the expected behavior first, then make the implementation match the promise.",
        "A lightweight checklist is usually enough to prevent expensive mistakes while keeping the team moving.",
        "The goal is not ceremony. The goal is enough structure that quality can survive a busy release week.",
    ]
    outcomes = [
        "That creates articles, features, and interfaces that are easier to trust and easier to maintain.",
        "The result is better editorial quality, better technical resilience, and fewer avoidable regressions.",
        "This approach makes the work easier to onboard, easier to review, and easier to improve later.",
        "When the system is readable, the platform scales with less stress and clearer ownership.",
        "That tradeoff usually leads to better publishing quality without slowing delivery unnecessarily.",
    ]
    tag_phrase = ", ".join(tag_names[:3])
    return "\n\n".join(
        [
            f"{topic} matters because {framing[index % len(framing)]}. On a {category_name.lower()} platform, readers feel the quality of these decisions quickly.",
            f"This seeded article connects {tag_phrase} into a realistic workflow for a modern publishing product. The examples are intentionally specific enough to look credible in demos, filtering, search, and detail pages.",
            execution[index % len(execution)],
            outcomes[index % len(outcomes)]
            + " Use this content to validate layouts, admin workflows, pagination, SEO fields, comments, reviews, and reactions across TeachBlog.",
        ]
    )


def build_curated_post_specs(
    categories: dict[str, Category],
    tags: dict[str, Tag],
    users: dict[str, User],
) -> list[dict]:
    return [
        {
            "title": "How FastAPI Shapes a Clean Service Layer",
            "excerpt": "A practical approach to modular FastAPI code without overengineering.",
            "content": (
                "FastAPI works best when route handlers stay thin and business rules live in focused "
                "services. This post covers dependency injection, schema boundaries, and a structure "
                "that stays readable as features grow.\n\n"
                "Use this article to validate the featured layout, related posts, rating widgets, and "
                "the admin editing flow with a realistic engineering topic."
            ),
            "category": categories["engineering"],
            "tags": [tags["FastAPI"], tags["PostgreSQL"], tags["API Design"]],
            "author": users[settings.default_admin_email.lower()],
            "featured_image": POST_IMAGE_POOLS["engineering"][0],
            "is_featured": True,
            "view_count": 1280,
            "published_at": datetime.now(timezone.utc) - timedelta(days=3),
        },
        {
            "title": "Designing a Blog Homepage That Feels Editorial",
            "excerpt": "Move beyond generic cards and build stronger visual rhythm.",
            "content": (
                "Editorial homepages need more than a hero and a grid. This walkthrough covers "
                "hierarchy, typography, imagery balance, and how to make featured stories feel "
                "intentional on both desktop and mobile.\n\n"
                "The article is written to stress the homepage composition, image crops, and design "
                "focused tagging inside the seeded experience."
            ),
            "category": categories["design"],
            "tags": [tags["UX"], tags["Design Systems"], tags["Content Strategy"]],
            "author": users["user1@teachblog.com"],
            "featured_image": POST_IMAGE_POOLS["design"][0],
            "is_featured": True,
            "view_count": 980,
            "published_at": datetime.now(timezone.utc) - timedelta(days=5),
        },
        {
            "title": "Practical Study Habits for Busy Developers",
            "excerpt": "A repeatable learning system for people balancing work and growth.",
            "content": (
                "Learning sticks when practice is scheduled, scoped, and reviewed. This article "
                "explains how to break topics into short sessions, write better notes, and keep "
                "momentum without relying on motivation alone.\n\n"
                "The piece is also useful for testing profile pages, category filters, and ranking by "
                "recently published educational content."
            ),
            "category": categories["learning"],
            "tags": [tags["Productivity"], tags["Career Growth"], tags["React"]],
            "author": users["user2@teachblog.com"],
            "featured_image": POST_IMAGE_POOLS["learning"][0],
            "is_featured": False,
            "view_count": 860,
            "published_at": datetime.now(timezone.utc) - timedelta(days=7),
        },
    ]


def build_generated_post_specs(
    categories: dict[str, Category],
    tags: dict[str, Tag],
    authors: list[User],
) -> list[dict]:
    used_slugs = {
        slugify("How FastAPI Shapes a Clean Service Layer"),
        slugify("Designing a Blog Homepage That Feels Editorial"),
        slugify("Practical Study Habits for Busy Developers"),
    }
    generated_specs: list[dict] = []
    category_slugs = list(TOPICS_BY_CATEGORY.keys())
    generated_count = max(TARGET_POST_COUNT - 3, 0)

    for index in range(generated_count):
        category_slug = category_slugs[index % len(category_slugs)]
        topics = TOPICS_BY_CATEGORY[category_slug]
        topic = topics[(index // len(category_slugs)) % len(topics)]
        pattern = TITLE_PATTERNS[
            (index // (len(category_slugs) * len(topics))) % len(TITLE_PATTERNS)
        ]
        title = pattern.format(topic=topic)
        slug = slugify(title)
        if slug in used_slugs:
            title = f"{title} Edition {index + 1}"
            slug = slugify(title)
        used_slugs.add(slug)

        category = categories[category_slug]
        image_pool = POST_IMAGE_POOLS[category_slug]
        category_tag_names = CATEGORY_TAG_MAP[category_slug]
        selected_tag_names = unique_values(
            [
                category_tag_names[0],
                category_tag_names[(index // 2) % len(category_tag_names)],
                TAG_NAMES[(index + len(category_slug)) % len(TAG_NAMES)],
                TAG_NAMES[(index * 3) % len(TAG_NAMES)],
            ]
        )[:3]
        generated_specs.append(
            {
                "title": title,
                "excerpt": build_excerpt(topic, category.name, index),
                "content": build_content(topic, category.name, selected_tag_names, index),
                "category": category,
                "tags": [tags[name] for name in selected_tag_names],
                "author": authors[index % len(authors)],
                "featured_image": image_pool[index % len(image_pool)],
                "is_featured": index < 12 or (index + 1) % 21 == 0,
                "view_count": 120 + ((index + 1) * 37) % 2400,
                "published_at": datetime.now(timezone.utc)
                - timedelta(
                    days=generated_count - index + 1,
                    hours=index % 23,
                    minutes=(index * 7) % 60,
                ),
            }
        )

    return generated_specs


def upsert_post(db, spec: dict) -> Post:
    slug = slugify(spec["title"])
    post = db.scalar(select(Post).where(Post.slug == slug))
    if not post:
        post = Post()
        db.add(post)

    post.title = spec["title"]
    post.slug = slug
    post.excerpt = spec["excerpt"]
    post.content = spec["content"]
    post.featured_image = spec["featured_image"]
    post.category = spec["category"]
    post.author_id = spec["author"].id
    post.is_published = True
    post.is_featured = spec["is_featured"]
    post.view_count = spec["view_count"]
    post.seo_title = spec["title"]
    post.seo_description = spec["excerpt"]
    post.published_at = spec["published_at"]
    post.tags = spec["tags"]
    return post


def seed_comments(db, posts: list[Post], commenters: list[User]) -> None:
    existing_keys = set(
        db.execute(select(Comment.post_id, Comment.user_id, Comment.content)).all()
    )

    for index, post in enumerate(posts):
        comment_count = 2 + (index % 2)
        category_label = post.category.name.lower() if post.category else "this topic"
        for offset in range(comment_count):
            commenter = commenters[(index + offset) % len(commenters)]
            content = COMMENT_TEMPLATES[(index + offset) % len(COMMENT_TEMPLATES)].format(
                title=post.title,
                category=category_label,
            )
            key = (post.id, commenter.id, content)
            if key in existing_keys:
                continue
            db.add(
                Comment(
                    post_id=post.id,
                    user_id=commenter.id,
                    content=content,
                    is_approved=True,
                )
            )
            existing_keys.add(key)


def seed_reviews(db, posts: list[Post], reviewers: list[User]) -> None:
    existing_reviews = {
        (review.post_id, review.user_id): review
        for review in db.scalars(select(Review)).all()
    }

    for index, post in enumerate(posts):
        review_count = 1 + (index % 3)
        for offset in range(review_count):
            reviewer = reviewers[(index + offset) % len(reviewers)]
            key = (post.id, reviewer.id)
            rating = 5 - ((index + offset) % 3)
            review_text = REVIEW_TEMPLATES[(index + offset) % len(REVIEW_TEMPLATES)]
            existing = existing_reviews.get(key)
            if existing:
                if not existing.review_text:
                    existing.review_text = review_text
                if existing.rating < 1 or existing.rating > 5:
                    existing.rating = rating
                continue
            review = Review(
                post_id=post.id,
                user_id=reviewer.id,
                rating=rating,
                review_text=review_text,
            )
            db.add(review)
            existing_reviews[key] = review


def seed_reactions(db, posts: list[Post], users: list[User]) -> None:
    admin_reactions = db.scalars(
        select(PostReaction).join(User).where(User.is_admin.is_(True))
    ).all()
    for reaction in admin_reactions:
        db.delete(reaction)

    existing_reactions = {
        (reaction.post_id, reaction.user_id): reaction
        for reaction in db.scalars(select(PostReaction)).all()
    }
    reaction_pattern = ["like", "heart", "like", "dislike"]

    for index, post in enumerate(posts):
        reaction_count = 1 + (index % min(4, len(users)))
        for offset in range(reaction_count):
            user = users[(index + offset) % len(users)]
            key = (post.id, user.id)
            reaction_type = reaction_pattern[(index + offset) % len(reaction_pattern)]
            existing = existing_reactions.get(key)
            if existing:
                existing.reaction_type = reaction_type
                continue
            reaction = PostReaction(
                post_id=post.id,
                user_id=user.id,
                reaction_type=reaction_type,
            )
            db.add(reaction)
            existing_reactions[key] = reaction


def seed_contact_messages(db) -> None:
    existing_subjects = set(db.scalars(select(ContactMessage.subject)).all())
    contact_names = [
        ("Areeba Khan", "areeba@example.com"),
        ("Omar Siddiq", "omar@example.com"),
        ("Kiran Shah", "kiran@example.com"),
        ("Farhan Ali", "farhan@example.com"),
        ("Sana Malik", "sana@example.com"),
        ("Rida Aslam", "rida@example.com"),
        ("Jawad Noor", "jawad@example.com"),
        ("Maham Tariq", "maham@example.com"),
        ("Hadi Abbas", "hadi@example.com"),
        ("Nadia Saeed", "nadia@example.com"),
    ]

    for index in range(30):
        name, email = contact_names[index % len(contact_names)]
        subject = f"{CONTACT_SUBJECTS[index % len(CONTACT_SUBJECTS)]} #{index + 1:02d}"
        if subject in existing_subjects:
            continue
        message = (
            f"Hello TeachBlog team, I am reaching out about {subject.lower()}. "
            "I want to test the seeded admin inbox with realistic content, timestamps, "
            "and read state changes."
        )
        db.add(
            ContactMessage(
                name=name,
                email=email,
                subject=subject,
                message=message,
                is_read=index % 3 == 0,
            )
        )
        existing_subjects.add(subject)


def seed() -> None:
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        users_by_email: dict[str, User] = {}
        for spec in USER_SPECS:
            user = get_or_create_user(db, **spec)
            users_by_email[user.email] = user

        categories = {
            slugify(name): get_or_create_category(db, name, description)
            for name, description in CATEGORY_SPECS
        }
        tags = {name: get_or_create_tag(db, name) for name in TAG_NAMES}

        about_page = db.scalar(select(AboutPage).order_by(AboutPage.id.asc()))
        if not about_page:
            about_page = AboutPage(
                title="TeachBlog",
                content=(
                    "TeachBlog is a modern publishing platform for software engineering, product "
                    "thinking, design systems, AI workflows, and practical career growth. The demo "
                    "content is seeded to feel editorial rather than empty so the full experience can "
                    "be tested from homepage to admin tools."
                ),
                mission="Make technical publishing easier to manage and easier for readers to trust.",
                vision="Create a professional blog platform that feels polished in both public and admin views.",
                team_info="An editorial, product, and engineering team collaborates to curate TeachBlog.",
            )
            db.add(about_page)
        else:
            if not about_page.content:
                about_page.content = (
                    "TeachBlog is a modern publishing platform for software engineering, product "
                    "thinking, design systems, AI workflows, and practical career growth."
                )
            if not about_page.mission:
                about_page.mission = (
                    "Make technical publishing easier to manage and easier for readers to trust."
                )
            if not about_page.vision:
                about_page.vision = (
                    "Create a professional blog platform that feels polished in both public and admin views."
                )
            if not about_page.team_info:
                about_page.team_info = (
                    "An editorial, product, and engineering team collaborates to curate TeachBlog."
                )

        author_pool = list(users_by_email.values())
        regular_users = [user for user in author_pool if not user.is_admin]

        post_specs = build_curated_post_specs(categories, tags, users_by_email)
        post_specs.extend(build_generated_post_specs(categories, tags, author_pool))

        seeded_posts: list[Post] = []
        for spec in post_specs:
            seeded_posts.append(upsert_post(db, spec))

        db.flush()
        seed_comments(db, seeded_posts, regular_users)
        seed_reviews(db, seeded_posts, regular_users)
        seed_reactions(db, seeded_posts, regular_users)
        seed_contact_messages(db)

        db.commit()


if __name__ == "__main__":
    seed()
